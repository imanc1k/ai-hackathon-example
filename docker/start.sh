#!/bin/sh
set -eu

# Groq mode is for running on your own computer only: the jury's container has no network
# and runs the local model, so a key passed by mistake is dropped here.
unset GROQ_API_KEY GROQ_MODEL

# The team's fine-tuned model from the release goes to models/model.gguf; without it the base model runs.
model=/qadam/models/model.gguf
speculative=""
if [ -s "$model" ]; then
  # The fine-tuned model learned the answer format, so the prompt needs no solved example.
  export QADAM_TUTOR_SHOTS="${QADAM_TUTOR_SHOTS:-0}"
  # Speculative decoding from n-grams of the train.csv reference answers (tools/lookup-cache.mjs).
  # The model verifies every proposed token and keeps only its own, so the answers do not change.
  # The dynamic cache is updated while serving, so it is copied to the writable /tmp.
  if [ -s /qadam/lookup/lookup-static.bin ] && cp /qadam/lookup/lookup-dynamic.bin /tmp/lookup-dynamic.bin 2>/dev/null; then
    speculative="--spec-type ngram-cache -lcs /qadam/lookup/lookup-static.bin -lcd /tmp/lookup-dynamic.bin"
  fi
else
  model=/opt/models/base.gguf
  export QADAM_TUTOR_SHOTS="${QADAM_TUTOR_SHOTS:-1}"
fi

# $speculative is unquoted on purpose: it holds several arguments or none.
# shellcheck disable=SC2086
llama-server -m "$model" --alias qwen3.5:0.8b --host 127.0.0.1 --port 8081 -t 4 -c 3072 -np 1 -ngl 0 --cache-ram 256 --jinja --reasoning-budget 0 $speculative &
model_pid=$!
web_pid=""
# shellcheck disable=SC2086
trap 'kill "$model_pid" $web_pid 2>/dev/null || true' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT

# Port 8000 opens only after the model has loaded, as in the template's entrypoint: the jury's
# script sends records as soon as the service answers, and until the model is ready every answer
# would be the fallback. The TZ gives the model 60 seconds to load.
waited=0
until curl -sf http://127.0.0.1:8081/health >/dev/null 2>&1; do
  kill -0 "$model_pid" 2>/dev/null || exit 1
  [ "$waited" -lt 120 ] || break
  sleep 0.5
  waited=$((waited + 1))
done

node /qadam/server.mjs &
web_pid=$!

# Keep the container healthy only while both services are running.
while kill -0 "$web_pid" 2>/dev/null && kill -0 "$model_pid" 2>/dev/null; do
  sleep 1
done
exit 1
