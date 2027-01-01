"""
ai_gateway — SudoOps AI's single doorway to the LLM (port 5002).

POST /v1/complete  {prompt, system?, max_tokens?, model?}
                -> {response, model, mock, stop_reason, usage}
GET  /health

With a real ANTHROPIC_API_KEY (sk-ant-…), requests go to Claude via the Anthropic
SDK. Without one (unset or a placeholder), a deterministic mock reply (clearly
labelled) is returned so the
rest of the platform still works offline. Real API failures are reported as
HTTP 502 — they are never silently replaced by a mock.
"""
import hashlib
import logging
import os

import anthropic
from dotenv import find_dotenv, load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

# .env lives at the repo root; find_dotenv walks up from this file.
# Existing environment variables (e.g. Docker env_file) take precedence.
load_dotenv(find_dotenv(usecwd=False))

DEFAULT_MODEL = os.getenv("AI_MODEL", "claude-opus-5-5")
DEFAULT_EFFORT = os.getenv("AI_EFFORT", "medium")   # low | medium | high | xhigh | max
DEFAULT_MAX_TOKENS = 16000
MAX_TOKENS_CAP = 64000
FALLBACK_BETA = "server-side-fallback-2026-07-01"

log = logging.getLogger("ai_gateway")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")

app = Flask(__name__)
CORS(app, origins=os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(","))

_client = None


def api_key_status() -> str:
    """'ok', 'missing', or 'placeholder' (set, but not shaped like an Anthropic key)."""
    key = (os.getenv("ANTHROPIC_API_KEY") or "").strip()
    if not key:
        return "missing"
    return "ok" if key.startswith("sk-ant-") else "placeholder"


def llm_mode() -> str:
    return "anthropic" if api_key_status() == "ok" else "mock"


def client() -> anthropic.Anthropic:
    global _client
    if _client is None:
        _client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY from the environment
    return _client


def mock_complete(prompt: str, system: str) -> dict:
    digest = hashlib.sha256(f"{system}\n{prompt}".encode()).hexdigest()[:8]
    why = "is a placeholder" if api_key_status() == "placeholder" else "is not set"
    text = (
        f"[MOCK RESPONSE — ANTHROPIC_API_KEY {why}, so no model was called]\n"
        f"Received a {len(prompt)}-character prompt (fingerprint {digest}). "
        "Set ANTHROPIC_API_KEY in .env and restart ai_gateway for real answers."
    )
    return {"response": text, "model": "mock", "mock": True, "stop_reason": "end_turn", "usage": {}}


def claude_complete(prompt: str, system: str, max_tokens: int, model: str) -> dict:
    kwargs = dict(
        model=model,
        max_tokens=max_tokens,
        messages=[{"role": "user", "content": prompt}],
        output_config={"effort": DEFAULT_EFFORT},
        # Server-side refusal fallback: a declined request is re-run on a suitable model
        betas=[FALLBACK_BETA],
        fallbacks="default",
    )
    if system:
        kwargs["system"] = system

    # Stream so long answers never hit HTTP timeouts; we only need the final message.
    with client().beta.messages.stream(**kwargs) as stream:
        message = stream.get_final_message()

    if message.stop_reason == "refusal":
        category = getattr(message.stop_details, "category", None) if message.stop_details else None
        raise RefusalError(f"The model declined this request{f' ({category})' if category else ''}.")

    text = "".join(block.text for block in message.content if block.type == "text").strip()
    usage = {
        "input_tokens": message.usage.input_tokens,
        "output_tokens": message.usage.output_tokens,
    }
    return {
        "response": text,
        "model": message.model,
        "mock": False,
        "stop_reason": message.stop_reason,
        "usage": usage,
    }


class RefusalError(Exception):
    pass


@app.get("/health")
def health():
    return jsonify(status="ok", service="ai_gateway", llm=llm_mode(), api_key=api_key_status(), model=DEFAULT_MODEL)


@app.post("/v1/complete")
def complete():
    body = request.get_json(silent=True) or {}
    prompt = body.get("prompt")
    if not isinstance(prompt, str) or not prompt.strip():
        return jsonify(error="'prompt' is required and must be a non-empty string."), 400

    system = body.get("system") or ""
    if not isinstance(system, str):
        return jsonify(error="'system' must be a string."), 400

    try:
        max_tokens = int(body.get("max_tokens") or DEFAULT_MAX_TOKENS)
    except (TypeError, ValueError):
        return jsonify(error="'max_tokens' must be an integer."), 400
    max_tokens = max(1, min(max_tokens, MAX_TOKENS_CAP))
    model = body.get("model") or DEFAULT_MODEL

    if llm_mode() == "mock":
        return jsonify(mock_complete(prompt, system))

    try:
        return jsonify(claude_complete(prompt, system, max_tokens, model))
    except RefusalError as e:
        return jsonify(error=str(e)), 422
    except anthropic.AuthenticationError:
        log.warning("Anthropic rejected the API key")
        return jsonify(error="Anthropic rejected the API key (401). Check ANTHROPIC_API_KEY in .env."), 502
    except anthropic.PermissionDeniedError as e:
        return jsonify(error=f"Anthropic API permission denied: {e.message}"), 502
    except anthropic.NotFoundError as e:
        return jsonify(error=f"Model or endpoint not found ({model}): {e.message}"), 502
    except anthropic.RateLimitError:
        return jsonify(error="Anthropic rate limit reached. Try again shortly."), 502
    except anthropic.BadRequestError as e:
        return jsonify(error=f"Anthropic rejected the request: {e.message}"), 502
    except anthropic.APIStatusError as e:
        return jsonify(error=f"Anthropic API error ({e.status_code}): {e.message}"), 502
    except anthropic.APIConnectionError:
        return jsonify(error="Could not reach the Anthropic API. Check the network connection."), 502


if __name__ == "__main__":
    app.run(host=os.getenv("HOST", "127.0.0.1"), port=int(os.getenv("PORT", "5002")), debug=False)
