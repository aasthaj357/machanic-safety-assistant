import json
import os

# -----------------------------
# CONFIG (YOUR FILES)
# -----------------------------
FILES = [
    ("brake_pro_segments.json", "brake_pro_structured.json", "brake_pro"),
    ("oil_changee_segments.json", "oil_change_structured.json", "oil_changee"),
    ("workshop_safetyy_segments.json", "workshop_structured.json", "workshop_safetyy")
]

FRAME_INTERVAL = 2  # must match frame extractor
WINDOW = 1  # context window

# -----------------------------
# 🔥 IMPORTANCE KEYWORDS (VIDEO-WISE)
# -----------------------------

# 🚗 BRAKE RELATED
BRAKE_KEYWORDS = [
    "brake", "caliper", "rotor", "pad", "lug", "wheel",
    "torque", "bolt", "nut", "jack", "stand", "lift",
    "tighten", "loosen", "remove", "install", "replace"
]

# 🛢️ OIL CHANGE RELATED
OIL_KEYWORDS = [
    "oil", "drain", "filter", "plug", "engine",
    "pour", "fill", "leak", "fluid", "cap",
    "remove", "install", "replace"
]

# 🏭 WORKSHOP / SAFETY
WORKSHOP_KEYWORDS = [
    "inspect", "check", "clean", "align", "secure",
    "support", "tighten", "loosen", "install",
    "remove", "hazard", "danger", "safety"
]

# 🔧 COMMON ACTION VERBS (VERY IMPORTANT)
ACTION_VERBS = [
    "remove", "loosen", "tighten", "install", "replace",
    "lift", "jack", "lower", "disconnect",
    "unscrew", "drain", "pour", "fill",
    "attach", "detach", "pull", "push"
]

# 🔩 OBJECT WORDS (CRUCIAL FILTER)
OBJECT_WORDS = [
    "bolt", "nut", "wheel", "brake", "caliper",
    "rotor", "pad", "oil", "filter", "plug",
    "car", "engine", "fluid"
]

# ❌ INTRO / USELESS PATTERNS
USELESS_PATTERNS = [
    "i'm going to show",
    "in this video",
    "first time",
    "tips and tricks",
    "hopefully",
    "you can",
    "we will",
    "today i'm",
    "let me show",
    "this video is",
    "welcome",
    "alright guys",
    "hey guys",
    "subscribe",
    "comment below"
]

# -----------------------------
# 🔍 SMART FILTER
# -----------------------------
def is_useful(text):
    text = text.lower().strip()

    score = 0

    # ❌ remove obvious fluff
    if any(p in text for p in USELESS_PATTERNS):
        return False

    # ✅ action verbs (strong signal)
    if any(word in text for word in ACTION_VERBS):
        score += 2

    # ✅ object presence
    if any(obj in text for obj in OBJECT_WORDS):
        score += 1

    # ✅ domain keywords (brake/oil/workshop)
    if any(word in text for word in BRAKE_KEYWORDS + OIL_KEYWORDS + WORKSHOP_KEYWORDS):
        score += 1

    # ✅ safety signals (important for workshop)
    if any(word in text for word in ["danger", "hazard", "careful", "warning", "risk"]):
        score += 2

    # ❌ too short penalty
    if len(text.split()) < 4:
        score -= 1

    # 🔥 FINAL DECISION
    return score >= 2

# -----------------------------
# 🧠 CONTEXT BUILDER
# -----------------------------
def get_context(segments, i):
    prev = segments[i-1]["text"] if i > 0 else ""
    curr = segments[i]["text"]
    nxt = segments[i+1]["text"] if i < len(segments)-1 else ""

    return f"{prev} {curr} {nxt}".strip()


# -----------------------------
# 🎯 FRAME MAPPING
# -----------------------------
def get_frame_index(timestamp_start):
    seconds = float(timestamp_start)
    return int(seconds / FRAME_INTERVAL)


# -----------------------------
# ⚙️ PROCESS FILE
# -----------------------------
def process_file(input_file, output_file, video_name):
    print(f"\n🔥 Processing {input_file}...")

    with open(input_file, "r") as f:
        segments = json.load(f)

    structured = []
    step_id = 0

    for i, seg in enumerate(segments):
        context = get_context(segments, i)

        # 🔥 FILTER USING CONTEXT
        if not is_useful(context):
            continue

        frame_idx = get_frame_index(seg["start"])

        step = {
            "step_number": step_id + 1,
            "timestamp": f"{seg['start']:.2f}-{seg['end']:.2f}",
            "action": seg["text"].strip(),
            "context": context,
            "frame": f"frames/{video_name}_frame_{frame_idx}.jpg"
        }

        structured.append(step)
        step_id += 1

    with open(output_file, "w") as f:
        json.dump(structured, f, indent=4)

    print(f"✅ Reduced to {len(structured)} HIGH-QUALITY steps → {output_file}")


# -----------------------------
# 🚀 RUN ALL
# -----------------------------
print("🚀 Building IMPORTANT structured steps...\n")

for inp, out, name in FILES:
    if not os.path.exists(inp):
        print(f"❌ Missing: {inp}")
        continue

    process_file(inp, out, name)

print("\n🎯 All structured files ready for AI!")