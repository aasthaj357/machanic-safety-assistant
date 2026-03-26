import whisper
import json
import os
import time

# -----------------------------
# CONFIG (YOUR ACTUAL FILES)
# -----------------------------
VIDEOS = [
    "brake_pro.mp4",
    "oil_changee.mp4",        # ⚠️ your file
    "workshop_safetyy.mp4"    # ⚠️ double y
]

MODEL_NAME = "base"   # can change later

# -----------------------------
# LOAD MODEL
# -----------------------------
print("Loading Whisper model...\n")
model = whisper.load_model(MODEL_NAME)

# -----------------------------
# TRANSCRIBE FUNCTION
# -----------------------------
def transcribe_video(video_path):
    if not os.path.exists(video_path):
        print(f"❌ File not found: {video_path}")
        return

    print(f"\n🎤 Transcribing: {video_path}")

    start_time = time.time()

    result = model.transcribe(video_path)
    segments = result["segments"]

    output_file = os.path.splitext(video_path)[0] + "_segments.json"

    with open(output_file, "w") as f:
        json.dump(segments, f, indent=4)

    total_time = time.time() - start_time

    print(f"✅ Saved: {output_file}")
    print(f"⏱️ Time taken: {total_time/60:.2f} minutes")


# -----------------------------
# RUN ALL VIDEOS
# -----------------------------
print("🔥 Starting transcription for all videos...\n")

for video in VIDEOS:
    transcribe_video(video)

print("\n🚀 All transcriptions completed!")