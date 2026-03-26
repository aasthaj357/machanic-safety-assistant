import cv2
import json
import os

video_path = "brake_beginner.mp4"
json_path = "brake_beginner_segments.json"

output_folder = "frames"
os.makedirs(output_folder, exist_ok=True)

# Load segments
with open(json_path, "r") as f:
    segments = json.load(f)

cap = cv2.VideoCapture(video_path)
fps = cap.get(cv2.CAP_PROP_FPS)

print("Extracting frames...")

for i, seg in enumerate(segments):
    time_sec = seg["start"]

    frame_number = int(time_sec * fps)
    cap.set(cv2.CAP_PROP_POS_FRAMES, frame_number)

    ret, frame = cap.read()
    if ret:
        filename = f"{output_folder}/frame_{i}.jpg"
        cv2.imwrite(filename, frame)
        print(f"Saved {filename}")

cap.release()
print("Done.")