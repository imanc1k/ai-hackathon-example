#!/bin/sh
set -eu

# Groq mode is for running on your own computer only: the jury's container has no network
# and runs the local model, so a key passed by mistake is dropped here.
unset GROQ_API_KEY GROQ_MODEL

# The team's fine-tuned model from the release goes to models/model.gguf; without it the base model runs.
model=/qadam/models/model.gguf
if [ -s "$model" ]; then
  # The fine-tuned model learned the answer format, so the prompt needs no solved example.
  export QADAM_TUTOR_SHOTS="${QADAM_TUTOR_SHOTS:-0}"
else
  model=/opt/models/base.gguf
  export QADAM_TUTOR_SHOTS="${QADAM_TUTOR_SHOTS:-1}"
fi

llama-server -m "$model" --alias qwen3.5:0.8b --host 127.0.0.1 --port 8081 -t 4 -c 3072 -np 1 -ngl 0 --cache-ram 256 --jinja --reasoning-budget 0 &
model_pid=$!

node /qadam/server.mjs &
web_pid=$!
trap 'kill "$model_pid" "$web_pid" 2>/dev/null || true' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT

# Keep the container healthy only while both services are running.
while kill -0 "$web_pid" 2>/dev/null && kill -0 "$model_pid" 2>/dev/null; do
  sleep 1
done
exit 1
