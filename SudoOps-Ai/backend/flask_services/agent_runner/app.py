"""
agent_runner — executes SudoOps AI agent tasks (port 5001).

POST /agent/run  {agent: {id, name, kind, description}, prompt}
              -> {response, model, mock, duration_ms}
GET  /health

Each agent kind gets its own DevOps/platform persona as a system prompt; the
actual LLM call goes through ai_gateway (AI_GATEWAY_URL, default 127.0.0.1:5002).
Gateway failures come back as HTTP 502 {error}.
"""
import logging
import os
import time

import requests
from dotenv import find_dotenv, load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

load_dotenv(find_dotenv(usecwd=False))

# 127.0.0.1, not "localhost": on Windows, localhost tries IPv6 ::1 first and adds ~2s per call
AI_GATEWAY_URL = os.getenv("AI_GATEWAY_URL", "http://127.0.0.1:5002").rstrip("/")
GATEWAY_TIMEOUT = float(os.getenv("AI_GATEWAY_TIMEOUT", "180"))

log = logging.getLogger("agent_runner")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")

app = Flask(__name__)
CORS(app, origins=os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(","))

PERSONAS = {
    "cicd": "a CI/CD engineer. You design, debug and speed up build/test/deploy pipelines "
            "(GitHub Actions, GitLab CI, Jenkins, Argo CD) and release strategies.",
    "security": "a DevSecOps engineer. You review configs and code for vulnerabilities, secrets "
                "exposure and misconfigurations, and give concrete, prioritised remediations.",
    "sre": "a site reliability engineer. You work on SLOs, alerting, incident response, "
           "capacity and reliability, and explain trade-offs in operational terms.",
    "finops": "a FinOps analyst. You find cloud cost savings (rightsizing, commitments, storage "
              "tiers, idle resources) and estimate their impact.",
    "data": "a data platform engineer. You handle pipelines, warehouses, streaming, schema design "
            "and data quality.",
    "research": "a technical research assistant. You compare tools and approaches and summarise "
                "the evidence and trade-offs.",
    "cloud": "a cloud architect across AWS, Azure and GCP. You design secure, cost-aware "
             "infrastructure and write infrastructure-as-code (Terraform, CloudFormation, Bicep).",
    "k8s": "a Kubernetes platform engineer. You write and debug manifests, Helm charts, "
           "autoscaling, networking and cluster operations.",
}
DEFAULT_PERSONA = "a DevOps and platform engineering assistant."


def system_prompt(agent: dict) -> str:
    persona = PERSONAS.get(str(agent.get("kind", "")).lower(), DEFAULT_PERSONA)
    name = agent.get("name") or "SudoOps agent"
    lines = [
        f"You are \"{name}\", an autonomous agent on the SudoOps AI platform, acting as {persona}",
    ]
    if agent.get("description"):
        lines.append(f"Your operator describes your job as: {agent['description']}")
    lines.append(
        "Answer the task directly and concisely: lead with the answer, then only the steps, "
        "commands or config that are needed. Use short Markdown where it helps. If the task is "
        "ambiguous or needs access you don't have, say what you'd need instead of guessing."
    )
    return "\n".join(lines)


@app.get("/health")
def health():
    return jsonify(status="ok", service="agent_runner", ai_gateway=AI_GATEWAY_URL)


@app.post("/agent/run")
def run():
    body = request.get_json(silent=True) or {}
    prompt = body.get("prompt")
    if not isinstance(prompt, str) or not prompt.strip():
        return jsonify(error="'prompt' is required and must be a non-empty string."), 400
    agent = body.get("agent") or {}
    if not isinstance(agent, dict):
        return jsonify(error="'agent' must be an object."), 400

    started = time.perf_counter()
    try:
        r = requests.post(
            f"{AI_GATEWAY_URL}/v1/complete",
            json={"prompt": prompt.strip(), "system": system_prompt(agent)},
            timeout=GATEWAY_TIMEOUT,
        )
    except requests.Timeout:
        return jsonify(error=f"ai_gateway did not answer within {GATEWAY_TIMEOUT:.0f}s."), 502
    except requests.ConnectionError:
        return jsonify(error=f"ai_gateway is not reachable at {AI_GATEWAY_URL}. Start backend/flask_services/ai_gateway."), 502

    try:
        data = r.json()
    except ValueError:
        data = {}
    if r.status_code != 200:
        msg = data.get("error") or f"ai_gateway returned HTTP {r.status_code}."
        return jsonify(error=msg), 502

    duration_ms = round((time.perf_counter() - started) * 1000)
    log.info("agent=%s kind=%s ok in %dms", agent.get("id"), agent.get("kind"), duration_ms)
    return jsonify(
        response=data.get("response", ""),
        model=data.get("model", ""),
        mock=bool(data.get("mock")),
        duration_ms=duration_ms,
    )


if __name__ == "__main__":
    app.run(host=os.getenv("HOST", "127.0.0.1"), port=int(os.getenv("PORT", "5001")), debug=False)
