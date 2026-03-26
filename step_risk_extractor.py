import json

# -----------------------------
# LOAD TRANSCRIPT SEGMENTS
# -----------------------------
with open("brake_beginner_segments.json", "r") as f:
    segments = json.load(f)

# -----------------------------
# RISK CLASSIFIER (basic for now)
# -----------------------------
def classify_risk(text):
    text = text.lower()

    if any(word in text for word in ["jack", "lift", "remove wheel", "brake", "under car"]):
        return "HIGH"
    elif any(word in text for word in ["tighten", "torque", "loosen", "bolt"]):
        return "MEDIUM"
    else:
        return "LOW"

# -----------------------------
# FILTER USEFUL STEPS
# -----------------------------
def is_useful_step(text):
    text = text.lower()

    action_keywords = [
        "remove", "loosen", "tighten", "install", "lift",
        "jack", "replace", "unscrew", "bolt", "torque",
        "attach", "disconnect", "pull", "push"
    ]

    return any(word in text for word in action_keywords)

# -----------------------------
# MERGE NEARBY SEGMENTS
# -----------------------------
def merge_segments(segments):
    merged = []
    buffer = ""

    for seg in segments:
        text = seg["text"].strip()

        # accumulate small fragments
        if len(text.split()) < 6:
            buffer += " " + text
        else:
            full_text = (buffer + " " + text).strip()
            merged.append({
                "start": seg["start"],
                "end": seg["end"],
                "text": full_text
            })
            buffer = ""

    return merged

# -----------------------------
# APPLY MERGING
# -----------------------------
segments = merge_segments(segments)

# -----------------------------
# BUILD STRUCTURED STEPS
# -----------------------------
structured_steps = []
filtered_index = 0

print("Filtering and structuring steps...\n")

for seg in segments:
    text = seg["text"].strip()

    if not is_useful_step(text):
        continue

    step = {
        "step_number": filtered_index + 1,
        "timestamp": f"{seg['start']:.2f}-{seg['end']:.2f}",
        "action": text,
        "risk_level": classify_risk(text),
        "frame": f"frames/frame_{filtered_index}.jpg"
    }

    structured_steps.append(step)
    filtered_index += 1

# -----------------------------
# SAVE OUTPUT
# -----------------------------
with open("structured_steps.json", "w") as f:
    json.dump(structured_steps, f, indent=4)

print(f"Saved {len(structured_steps)} structured steps to structured_steps.json")