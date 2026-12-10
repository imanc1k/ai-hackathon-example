"""Qadam: LoRA fine-tuning of Qwen3.5-0.8B on the hackathon train.csv.

The prompt built here must stay identical to the one in server.mjs (function tutorPrompt),
otherwise the fine-tuned model sees a different format at inference time.
"""
import csv
import json
import math
import os
import random
import re
import time

SUBJECTS = {"math": "математика", "physics": "физика", "chemistry": "химия", "informatics": "информатика"}

SYSTEM = {
    "ru": ("Ты — репетитор по математике, физике, химии и информатике. Найди ошибку ученика и покажи путь "
           "к решению, не называя верный ответ. Отвечай по-русски в JSON с полями diagnosis, hint_steps, check_question."),
    "kk": ("Сен — математика, физика, химия және информатика пәндерінің репетиторысың. Оқушының қатесін тауып, "
           "дұрыс жауапты атамай шешу жолын көрсет. Қазақша JSON түрінде жауап бер: diagnosis, hint_steps, check_question."),
}

LABELS = {
    "ru": ("Предмет", "Задача", "Верный ответ", "Ответ ученика", "Оценка: ответ ученика верный.", "Оценка: ответ ученика неверный."),
    "kk": ("Пән", "Есеп", "Дұрыс жауап", "Оқушының жауабы", "Бағалау: оқушының жауабы дұрыс.", "Бағалау: оқушының жауабы қате."),
}

TARGET_MODULES = ["q_proj", "k_proj", "v_proj", "o_proj", "in_proj_qkv", "in_proj_z", "out_proj",
                  "gate_proj", "up_proj", "down_proj"]


def user_text(language, subject, task, correct_answer, student_answer, student_right):
    subject_label, task_label, correct_label, student_label, right_text, wrong_text = LABELS[language]
    return "\n".join([
        f"{subject_label}: {SUBJECTS.get(subject, subject)}",
        f"{task_label}: {task.strip()}",
        f"{correct_label}: {correct_answer.strip()}",
        f"{student_label}: {student_answer.strip()}",
        right_text if student_right else wrong_text,
    ])


def messages_for(row):
    right = row["is_correct"].strip().lower() == "true"
    return [
        {"role": "system", "content": SYSTEM[row["language"]]},
        {"role": "user", "content": user_text(row["language"], row["subject"], row["task"],
                                              row["correct_answer"], row["student_answer"], right)},
    ]


def target_json(row):
    hints = [step.strip() for step in re.split(r"\s+\|\s+", row["ref_hints"]) if step.strip()]
    return json.dumps({"diagnosis": row["ref_diagnosis"].strip(), "hint_steps": hints,
                       "check_question": row["ref_check"].strip()}, ensure_ascii=False)


def read_rows(path):
    with open(path, encoding="utf-8") as handle:
        return list(csv.DictReader(handle))


def encode(tokenizer, row, max_len):
    prompt = tokenizer.apply_chat_template(messages_for(row), tokenize=False, add_generation_prompt=True,
                                           enable_thinking=False)
    prompt_ids = tokenizer(prompt, add_special_tokens=False)["input_ids"]
    target_ids = tokenizer(target_json(row) + "<|im_end|>", add_special_tokens=False)["input_ids"]
    ids = (prompt_ids + target_ids)[:max_len]
    labels = ([-100] * len(prompt_ids) + target_ids)[:max_len]
    return {"input_ids": ids, "labels": labels}


def batches(examples, batch_size, pad_id, shuffle, seed):
    order = list(range(len(examples)))
    if shuffle:
        random.Random(seed).shuffle(order)
    for start in range(0, len(order), batch_size):
        chunk = [examples[i] for i in order[start:start + batch_size]]
        width = max(len(item["input_ids"]) for item in chunk)
        ids = [item["input_ids"] + [pad_id] * (width - len(item["input_ids"])) for item in chunk]
        labels = [item["labels"] + [-100] * (width - len(item["labels"])) for item in chunk]
        mask = [[1] * len(item["input_ids"]) + [0] * (width - len(item["input_ids"])) for item in chunk]
        yield ids, labels, mask


def lora_model(model, rank=16, alpha=32, dropout=0.05, checkpointing=True):
    """Gradient checkpointing keeps memory near 1.5 GB per sequence: without fla/causal-conv1d kernels
    the linear-attention layers fall back to a PyTorch path that stores large per-token states."""
    from peft import LoraConfig, get_peft_model
    if checkpointing:
        model.gradient_checkpointing_enable(gradient_checkpointing_kwargs={"use_reentrant": False})
    config = LoraConfig(r=rank, lora_alpha=alpha, lora_dropout=dropout, target_modules=TARGET_MODULES,
                        bias="none", task_type="CAUSAL_LM")
    return get_peft_model(model, config)


def batch_loss(peft_model, ids, labels, mask):
    """Cross-entropy on answer tokens only; lm_head runs only where a label exists (vocab is 248k)."""
    import torch
    import torch.nn.functional as F
    causal = peft_model.base_model.model
    hidden = causal.model(input_ids=ids, attention_mask=mask).last_hidden_state
    shifted = labels[:, 1:]
    keep = shifted != -100
    picked = hidden[:, :-1][keep]
    logits = causal.lm_head(picked).float()
    return F.cross_entropy(logits, shifted[keep])


def train(peft_model, examples, *, device, epochs=2, batch_size=4, accumulation=4, lr=2e-4, fp16=True,
          seed=7, log=print, max_steps=None):
    import torch
    params = [p for p in peft_model.parameters() if p.requires_grad]
    optimizer = torch.optim.AdamW(params, lr=lr, weight_decay=0.0)
    per_epoch = math.ceil(len(examples) / batch_size)
    total = math.ceil(per_epoch * epochs / accumulation)
    if max_steps:
        total = min(total, max_steps)
    warmup = max(1, int(total * 0.05))

    def lr_at(step):
        if step < warmup:
            return lr * (step + 1) / warmup
        progress = (step - warmup) / max(1, total - warmup)
        return lr * (0.1 + 0.9 * 0.5 * (1 + math.cos(math.pi * progress)))

    scaler = torch.amp.GradScaler("cuda", enabled=fp16 and device.type == "cuda")
    peft_model.train()
    step, micro, running, started = 0, 0, [], time.time()
    for epoch in range(epochs):
        for ids, labels, mask in batches(examples, batch_size, peft_model.config.pad_token_id or 0, True, seed + epoch):
            ids = torch.tensor(ids, device=device)
            labels = torch.tensor(labels, device=device)
            mask = torch.tensor(mask, device=device)
            with torch.autocast(device_type=device.type, dtype=torch.float16,
                                enabled=fp16 and device.type == "cuda"):
                loss = batch_loss(peft_model, ids, labels, mask)
            if not torch.isfinite(loss):
                raise FloatingPointError(f"loss is {loss.item()} at step {step}")
            scaler.scale(loss / accumulation).backward()
            running.append(loss.item())
            micro += 1
            if micro % accumulation:
                continue
            for group in optimizer.param_groups:
                group["lr"] = lr_at(step)
            scaler.unscale_(optimizer)
            torch.nn.utils.clip_grad_norm_(params, 1.0)
            scaler.step(optimizer)
            scaler.update()
            optimizer.zero_grad(set_to_none=True)
            step += 1
            if step % 10 == 0 or step == total:
                log(f"step {step}/{total}  loss {sum(running) / len(running):.3f}  "
                    f"{time.time() - started:.0f}s")
                running = []
            if step >= total:
                return step
    return step


def eval_loss(peft_model, examples, device, fp16=True, batch_size=8):
    import torch
    peft_model.eval()
    total, count = 0.0, 0
    with torch.no_grad():
        for ids, labels, mask in batches(examples, batch_size, peft_model.config.pad_token_id or 0, False, 0):
            ids = torch.tensor(ids, device=device)
            labels = torch.tensor(labels, device=device)
            mask = torch.tensor(mask, device=device)
            with torch.autocast(device_type=device.type, dtype=torch.float16,
                                enabled=fp16 and device.type == "cuda"):
                loss = batch_loss(peft_model, ids, labels, mask)
            total += loss.item() * len(ids)
            count += len(ids)
    peft_model.train()
    return total / max(1, count)


def generate(peft_model, tokenizer, row, device, max_new_tokens=220):
    import torch
    prompt = tokenizer.apply_chat_template(messages_for(row), tokenize=False, add_generation_prompt=True,
                                           enable_thinking=False)
    ids = tokenizer(prompt, add_special_tokens=False, return_tensors="pt")["input_ids"].to(device)
    peft_model.eval()
    with torch.no_grad(), torch.autocast(device_type=device.type, dtype=torch.float16,
                                         enabled=device.type == "cuda"):
        out = peft_model.generate(input_ids=ids, max_new_tokens=max_new_tokens, do_sample=False,
                                  eos_token_id=tokenizer.convert_tokens_to_ids("<|im_end|>"))
    peft_model.train()
    return tokenizer.decode(out[0, ids.shape[1]:], skip_special_tokens=True).strip()


def merge_into_original(peft_model, source_dir, out_dir, rank=16, alpha=32):
    """Add the LoRA deltas to the original checkpoint, keeping its exact tensor names and dtypes,
    so llama.cpp's converter treats the result like the original Qwen3.5 release."""
    import shutil
    import torch
    from safetensors import safe_open
    from safetensors.torch import save_file

    os.makedirs(out_dir, exist_ok=True)
    weights = [name for name in os.listdir(source_dir) if name.endswith(".safetensors")]
    for name in os.listdir(source_dir):
        if not name.endswith(".safetensors") and os.path.isfile(os.path.join(source_dir, name)):
            shutil.copy(os.path.join(source_dir, name), os.path.join(out_dir, name))

    state = peft_model.state_dict()
    scaling = alpha / rank
    deltas = {}
    for key, value in state.items():
        if ".lora_A." not in key:
            continue
        module = key.split(".lora_A.")[0]                      # base_model.model.model.layers.N.x.y
        b_key = key.replace(".lora_A.", ".lora_B.")
        path = module.split("base_model.model.", 1)[1]         # model.layers.N.x.y
        original = "model.language_model." + path[len("model."):] + ".weight"
        deltas[original] = (state[b_key].float() @ value.float()) * scaling
    used = set()
    for name in weights:
        tensors = {}
        with safe_open(os.path.join(source_dir, name), "pt") as handle:
            metadata = handle.metadata()
            for key in handle.keys():
                tensor = handle.get_tensor(key)
                if key in deltas:
                    tensor = (tensor.float() + deltas[key].to(tensor.device)).to(tensor.dtype)
                    used.add(key)
                tensors[key] = tensor.contiguous()
        save_file(tensors, os.path.join(out_dir, name), metadata=metadata or {"format": "pt"})
    missing = set(deltas) - used
    if missing:
        raise KeyError(f"LoRA weights without a matching tensor: {sorted(missing)[:5]}")
    return len(used)
