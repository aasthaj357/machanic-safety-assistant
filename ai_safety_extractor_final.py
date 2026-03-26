import json
import requests
import time
import os

# -----------------------------
# CONFIG
# -----------------------------
MODEL_NAME = "llama3:latest"
OLLAMA_URL = "http://localhost:11434/api/generate"

FILES = [
    ("structured_steps.json", "ai_steps_brake_beginner.json"),
    ("brake_pro_structured.json", "ai_steps_brake_pro.json"),
    ("oil_change_structured.json", "ai_steps_oil_change.json"),
    ("workshop_structured.json", "ai_steps_workshop.json")
]

MAX_STEPS = 125   # sweet spot
DELAY = 0.4       # prevents overload

# -----------------------------
# SAFE JSON PARSER
# -----------------------------
def safe_json_parse(text):
    try:
        return json.loads(text)
    except:
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1:
            try:
                return json.loads(text[start:end+1])
            except:
                pass
    return {
        "risk_level": "MEDIUM",
        "reason": "Parsing failed, defaulted",
        "ppe": [],
        "warning": "Check step manually",
        "efficiency_tip": "Proceed carefully"
    }

# -----------------------------
# CONTEXT BUILDER
# -----------------------------
def get_context(steps, i):
    prev = steps[i-1]["action"] if i > 0 else ""
    curr = steps[i]["action"]
    nxt = steps[i+1]["action"] if i < len(steps)-1 else ""

    return f"{prev} {curr} {nxt}".strip()

# -----------------------------
# AI CALL
# -----------------------------
def analyze_step(context_text):
    prompt = f"""
You are a professional mechanical safety expert.

Analyze the step WITH CONTEXT and return STRICT JSON:

{{
  "risk_level": "LOW | MEDIUM | HIGH",
  "reason": "why this step is risky",
  "ppe": ["item1", "item2"],
  "warning": "clear safety advice",
  "efficiency_tip": "how to do this faster or better"
}}

Rules:
- HIGH = injury risk (lifting car, heavy tools, pressure, fluids)
- MEDIUM = tools, torque, moderate force
- LOW = minimal risk
- Always include PPE if relevant
- Keep answers short and practical
- DO NOT explain outside JSON

Step context:
{context_text}
"""

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False
            },
            timeout=120
        )

        raw_output = response.json()["response"].strip()
        return safe_json_parse(raw_output)

    except Exception as e:
        return {
            "risk_level": "MEDIUM",
            "reason": f"Error: {str(e)}",
            "ppe": [],
            "warning": "Model failed",
            "efficiency_tip": "Retry step"
        }

# -----------------------------
# PROCESS FILE
# -----------------------------
def process_file(input_file, output_file):
    if not os.path.exists(input_file):
        print(f"❌ Missing: {input_file}")
        return

    with open(input_file, "r") as f:
        steps = json.load(f)

    total_steps = min(len(steps), MAX_STEPS)

    print(f"\n🔥 Processing {input_file} ({total_steps} steps)...")

    results = []
    start_time = time.time()

    for i in range(total_steps):
        step = steps[i]

        context = get_context(steps, i)

        print(f"[{i+1}/{total_steps}] {step['action']}")

        step_start = time.time()

        ai_result = analyze_step(context)

        # 🔥 CRITICAL: Prevent HIGH downgrade
        base_risk = step.get("risk_level", "MEDIUM")
        ai_risk = ai_result.get("risk_level", "MEDIUM")

        if base_risk == "HIGH" and ai_risk != "HIGH":
            ai_result["risk_level"] = "HIGH"

        step["ai_analysis"] = ai_result
        results.append(step)

        step_time = time.time() - step_start
        print(f"   ⏱ {step_time:.2f} sec")

        time.sleep(DELAY)

    with open(output_file, "w") as f:
        json.dump(results, f, indent=4)

    total_time = (time.time() - start_time) / 60
    print(f"\n✅ Saved → {output_file}")
    print(f"⏱ Total time: {total_time:.2f} minutes")

# -----------------------------
# RUN ALL
# -----------------------------
print("🚀 Starting FINAL AI safety extraction...\n")

for inp, out in FILES:
    process_file(inp, out)

print("\n🔥 ALL VIDEOS PROCESSED SUCCESSFULLY!")