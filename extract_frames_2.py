import cv2
import os

# -----------------------------
# CONFIG (YOUR VIDEOS)
# -----------------------------
VIDEOS = [
    "brake_pro.mp4",
    "oil_changee.mp4",
    "workshop_safetyy.mp4"
]

OUTPUT_DIR = "frames"
FRAME_INTERVAL = 2  # MUST match step extractor

os.makedirs(OUTPUT_DIR, exist_ok=True)

# -----------------------------
# EXTRACT FUNCTION
# -----------------------------
def extract_frames(video_path):
    print(f"\nProcessing: {video_path}")

    cap = cv2.VideoCapture(video_path)

    if not cap.isOpened():
        print(f"❌ Failed to open {video_path}")
        return

    fps = cap.get(cv2.CAP_PROP_FPS)
    interval = int(fps * FRAME_INTERVAL)

    frame_count = 0
    saved_count = 0

    video_name = os.path.splitext(video_path)[0]

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_count % interval == 0:
            filename = f"{OUTPUT_DIR}/{video_name}_frame_{saved_count}.jpg"
            cv2.imwrite(filename, frame)
            saved_count += 1

        frame_count += 1

    cap.release()
    print(f"✅ {video_path} → {saved_count} frames")


# -----------------------------
# RUN ALL
# -----------------------------
print("🔥 Extracting frames...\n")

for video in VIDEOS:
    extract_frames(video)

print("\n🚀 All frames extracted!")