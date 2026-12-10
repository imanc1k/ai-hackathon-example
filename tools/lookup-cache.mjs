// Builds the n-gram lookup caches that llama-server uses for speculative decoding (--spec-type ngram-cache).
//
// The fine-tuned model answers in the layout of the reference answers in data/train.csv, so short runs of
// tokens from those answers predict most of its output. llama-server proposes the next few tokens from these
// n-gram counts and the model checks them in one batch: it keeps the tokens it would have generated anyway
// and drops the rest. The answer stays the model's own; only fewer sequential steps are needed.
//
// The tokens come from llama-server's /tokenize, so they match the model exactly. Start a server with any
// Qwen3.5-0.8B GGUF (the vocabulary is the same for the base and the fine-tuned model), for example:
//   docker run --rm -p 8081:8081 --entrypoint llama-server ghcr.io/pavlentiyys/ai-hackathon-base:latest \
//     -m /opt/models/base.gguf --host 0.0.0.0 --port 8081
//   node tools/lookup-cache.mjs http://127.0.0.1:8081 data/train.csv docker
//
// File format of llama.cpp common_ngram_cache_save, little-endian: for every n-gram, 4 × int32 tokens
// (unused positions are -1), int32 number of continuations, then (int32 token, int32 count) pairs.
// static: 2-grams (LLAMA_NGRAM_STATIC); dynamic: 1- to 4-grams (LLAMA_NGRAM_MIN..LLAMA_NGRAM_MAX).
import fs from "node:fs";
import path from "node:path";
import { answerJson, parseCsv } from "../tutor.mjs";

const [server = "http://127.0.0.1:8081", csvPath = "data/train.csv", outDir = "docker"] = process.argv.slice(2);

const rows = parseCsv(fs.readFileSync(csvPath, "utf8"))
  .filter((row) => row.ref_diagnosis && row.ref_hints && row.ref_check);
if (!rows.length) throw new Error(`no reference answers in ${csvPath}`);

async function tokenize(content) {
  const response = await fetch(new URL("/tokenize", server), {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, add_special: false })
  });
  if (!response.ok) throw new Error(`/tokenize: HTTP ${response.status}`);
  const { tokens } = await response.json();
  return tokens;
}

const sequences = [];
for (const row of rows) sequences.push(await tokenize(answerJson(row)));

function build(sizes) {
  const cache = new Map();
  for (const tokens of sequences) {
    for (const size of sizes) {
      for (let end = size; end < tokens.length; end++) {
        const ngram = tokens.slice(end - size, end);
        while (ngram.length < 4) ngram.push(-1);
        const key = ngram.join(",");
        const counts = cache.get(key) ?? new Map();
        counts.set(tokens[end], (counts.get(tokens[end]) ?? 0) + 1);
        cache.set(key, counts);
      }
    }
  }
  return cache;
}

function save(cache, file) {
  const parts = [];
  for (const [key, counts] of cache) {
    const entry = Buffer.alloc(20 + 8 * counts.size);
    key.split(",").forEach((token, index) => entry.writeInt32LE(Number(token), 4 * index));
    entry.writeInt32LE(counts.size, 16);
    let offset = 20;
    for (const [token, count] of counts) {
      entry.writeInt32LE(token, offset);
      entry.writeInt32LE(count, offset + 4);
      offset += 8;
    }
    parts.push(entry);
  }
  fs.writeFileSync(file, Buffer.concat(parts));
  return cache.size;
}

fs.mkdirSync(outDir, { recursive: true });
const staticCount = save(build([2]), path.join(outDir, "lookup-static.bin"));
const dynamicCount = save(build([1, 2, 3, 4]), path.join(outDir, "lookup-dynamic.bin"));
console.log(`${rows.length} answers: ${staticCount} static and ${dynamicCount} dynamic n-grams in ${outDir}`);
