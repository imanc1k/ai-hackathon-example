// Optional cloud mode for running Qadam on your own computer (Start-Groq.cmd): the chat, the lab and
// the mistake analysis use a large Groq model instead of the local Qwen. This file is not copied into
// the Docker image: the jury runs the container without network and with the local model only
// (TZ: «без сети», «внутри образа работает только базовая модель»; Положение 5.4 и 9.1).
const api = "https://api.groq.com/openai/v1";
// Preferred chat models, best first. Groq changes its line-up often (in December 2026: qwen/qwen3.8-27b,
// openai/gpt-oss-120b and -20b), so these are patterns checked against GET /models, the larger model
// wins within a pattern, and GROQ_MODEL can name any other model. Qwen answers closest to the
// references, Kazakh included; gpt-oss is a reasoning model and gets reasoning_effort "low".
const preferred = [/^qwen\//u, /gpt-oss-120b/u, /kimi-k2/u, /llama-3\.3-70b/u, /llama-4/u, /gpt-oss-20b/u, /llama-3\.1-8b/u];
const notChat = /whisper|tts|guard|orpheus|playai|compound|distil|embed|allam/iu;
const size = (id) => Number(/(\d+(?:\.\d+)?)b\b/u.exec(id)?.[1] || 0);

function ranked(ids, requested) {
  const chat = ids.filter((id) => !notChat.test(id));
  const order = preferred.flatMap((pattern) => chat.filter((id) => pattern.test(id)).sort((a, b) => size(b) - size(a)));
  const rest = chat.filter((id) => !order.includes(id));
  return [...new Set([requested, ...order, ...rest].filter(Boolean))];
}
const problems = {
  bad_key: "ключ не подошёл. Ключ начинается с gsk_, создать новый можно на console.groq.com/keys",
  no_model: "этой модели нет в вашем аккаунте Groq. Уберите GROQ_MODEL, и модель выберется сама",
  rate_limit: "исчерпан лимит запросов Groq. Подождите минуту",
  network: "нет связи с api.groq.com. Проверьте интернет",
  unavailable: "Groq ответил ошибкой"
};

class GroqError extends Error {
  constructor(kind, status, detail = "") {
    super(kind);
    this.kind = kind;
    this.status = status;
    this.detail = detail;
  }
}

const pause = (ms, signal) => new Promise((resolve, reject) => {
  const timer = setTimeout(resolve, ms);
  signal?.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
});

// A model asked for JSON object mode still needs to be told the fields; the schema goes into the
// first system message so every model sees one instruction block.
function withSchema(messages, format) {
  if (!format) return messages;
  const rule = " Ответ — только JSON-объект по этой JSON-схеме: " + JSON.stringify(format);
  const first = messages.findIndex((message) => message.role === "system");
  if (first < 0) return [{ role: "system", content: rule.trim() }, ...messages];
  return messages.map((message, index) => index === first ? { ...message, content: message.content + rule } : message);
}

export function groqProvider(key, requested = "") {
  const authorization = { Authorization: "Bearer " + key };
  let model = requested;
  let candidates = [];
  let state = { ok: false, at: 0, problem: "" };

  function report(problem, detail = "") {
    if (problem !== state.problem) {
      console.error("Groq: " + (problems[problem] || problem) + (detail ? " (" + detail + ")" : "") + ".");
    }
    state = { ok: false, at: Date.now(), problem };
  }

  // Checks the key and picks the model; repeated every 5 minutes when fine, every 15 s after a failure.
  async function ready() {
    if (Date.now() - state.at < (state.ok ? 300000 : 15000)) return state.ok;
    try {
      const response = await fetch(api + "/models", { headers: authorization, signal: AbortSignal.timeout(8000) });
      if (response.status === 401 || response.status === 403) throw new GroqError("bad_key", 503);
      if (!response.ok) throw new GroqError("unavailable", 503, "HTTP " + response.status);
      const ids = (await response.json()).data.filter((item) => item.active !== false).map((item) => item.id);
      if (requested && !ids.includes(requested)) throw new GroqError("no_model", 503, requested);
      candidates = ranked(ids, requested);
      if (!candidates.length) throw new GroqError("no_model", 503);
      if (candidates[0] !== model || !state.ok) console.log("Groq: модель " + candidates[0] + ".");
      model = candidates[0];
      state = { ok: true, at: Date.now(), problem: "" };
    } catch (error) {
      if (error instanceof GroqError) report(error.kind, error.detail);
      else report("network");
    }
    return state.ok;
  }

  // One model's call. Returns null when this model is rate-limited, so the caller can try the next one.
  async function call(name, messages, signal, format, maxTokens, temperature, seed) {
    const body = {
      model: name, messages: withSchema(messages, format), temperature, seed,
      // A large model writes Kazakh in more tokens than Qwen does; the callers trim long replies.
      max_tokens: Math.max(maxTokens * 2, 400),
      ...(format ? { response_format: { type: "json_object" } } : {}),
      ...(/gpt-oss/u.test(name) ? { reasoning_effort: "low" } : {})
    };
    for (let attempt = 0; ; attempt++) {
      let response;
      try {
        response = await fetch(api + "/chat/completions", {
          method: "POST", headers: { ...authorization, "Content-Type": "application/json" },
          body: JSON.stringify(body), signal
        });
      } catch {
        if (signal?.aborted) throw new GroqError("timeout", 504);
        report("network");
        throw new GroqError("network", 503);
      }
      if (response.status === 429) return null;
      if (response.status >= 500 && attempt === 0) {
        await pause(1000, signal);
        continue;
      }
      if (response.status === 401 || response.status === 403) {
        report("bad_key");
        throw new GroqError("bad_key", 503);
      }
      if (response.status === 404) {
        state.at = 0;  // the model was retired: the next check picks another one
        return null;
      }
      // 400 json_validate_failed: the model wrote broken JSON, and the caller retries with sampling.
      if (response.status === 400 && format) throw new GroqError("invalid_json", 502);
      if (!response.ok) {
        console.error("Groq: " + problems.unavailable + " HTTP " + response.status + ".");
        throw new GroqError("unavailable", 503);
      }
      const reply = await response.json();
      const choice = reply.choices?.[0];
      const content = String(choice?.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>/gu, "").trim();
      return { content, cut: choice?.finish_reason === "length" };
    }
  }

  async function complete({ messages, signal, format = null, maxTokens = 400, temperature = 0.2, seed = 7 }) {
    if (!(await ready())) throw new GroqError(state.problem || "unavailable", 503);
    // Free-tier limits are per model (about 8000 tokens a minute each), so a busy model hands over.
    for (const name of candidates.slice(0, 3)) {
      const result = await call(name, messages, signal, format, maxTokens, temperature, seed);
      if (result) return result;
    }
    console.error("Groq: " + problems.rate_limit + ".");
    throw new GroqError("rate_limit", 503);
  }

  return { ready, complete, get model() { return model; } };
}
