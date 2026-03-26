const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ==============================
// STRICT FILE MAPPING — DO NOT CHANGE
// ==============================
const VIDEO_FILES = {
  brake_beginner:  "ai_steps_brake_beginner.json",
  brake_pro:       "ai_steps_brake_pro.json",
  oil_change:      "ai_steps_oil_change.json",
  workshop_safety: "ai_steps_workshop.json"
};

// ==============================
// STATIC FILE SERVING
// ==============================
app.use("/frames", express.static(path.join(__dirname, "frames")));
app.use(express.static(path.join(__dirname, "public")));

// ==============================
// GET /api/videos
// Returns array of video keys
// ==============================
app.get("/api/videos", (req, res) => {
  res.json(Object.keys(VIDEO_FILES));
});

// ==============================
// GET /api/steps/:video
// Uses VIDEO_FILES mapping strictly
// ==============================
app.get("/api/steps/:video", (req, res) => {
  const { video } = req.params;

  // Return 404 if key is not in mapping
  if (!VIDEO_FILES[video]) {
    return res.status(404).json({ error: `Unknown video key: "${video}"` });
  }

  const filePath = path.join(__dirname, VIDEO_FILES[video]);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      error: `JSON file not found: ${VIDEO_FILES[video]}`
    });
  }

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    res.json(JSON.parse(raw));
  } catch (err) {
    console.error("Parse error:", err.message);
    res.status(500).json({ error: "Failed to parse JSON file" });
  }
});

app.listen(PORT, () => {
  console.log(`\n  Mechanic Safety Assistant`);
  console.log(`  http://localhost:${PORT}\n`);
});
