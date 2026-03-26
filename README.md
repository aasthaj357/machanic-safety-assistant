# Mechanic Safety Assistant 🚗🦺

## Overview

This project is an AI-powered mechanic safety assistant that analyzes repair procedures from videos and provides:

* Risk level assessment 🔴🟡🟢
* Safety warnings ⚠️
* PPE (Protective Equipment) recommendations 🦺
* Efficiency tips ⚡
* Step-by-step visual guidance 🖼️

It converts raw repair videos into structured, actionable safety insights.

---

## Key Features

### 1. Video → Structured Steps

* Transcribes videos using Whisper
* Extracts meaningful steps using keyword + context filtering
* Maps each step to corresponding video frames

---

### 2. AI Safety Analysis

* Context-aware reasoning per step
* Outputs:

  * Risk level
  * Reason
  * PPE recommendations
  * Warning
  * Efficiency tip

---

### 3. Frontend Interface

* Browse steps per task
* View frame + action + safety insights
* Task selection (Brake / Oil / Workshop)

---

## Tech Stack

**Backend**

* Python (AI pipeline)
* Whisper (transcription)
* Ollama / LLM (reasoning)

**Frontend**

* Node.js + Express
* HTML, CSS, JavaScript

---

## Project Structure

```
MECHANIC_SAFETY/
│
├── frames/                      # Extracted frames
├── public/                      # Frontend files
├── server.js                    # Node backend
├── package.json
│
├── ai_steps_brake_beginner.json
├── ai_steps_brake_pro.json
├── ai_steps_oil_change.json
├── ai_steps_workshop.json
│
├── step_risk_extractor.py
├── step_risk_extractor2.py
├── ai_safety_extractor_final.py
├── transcribe_all.py
├── extract_frames.py
```

---

## How It Works

1. Transcribe video → segments
2. Filter important steps (context-aware)
3. Extract frames
4. Run AI safety analysis
5. Display results in frontend

---

## How to Run

```bash
npm install
node server.js
```

Open:

```
http://localhost:3000
```

---

## Future Improvements

* Image-based real-time detection
* Voice assistant for mechanics
* Mobile-friendly UI
* Multi-language support

---

## Use Case

Helps:

* Beginner mechanics
* Workshop trainees
* DIY vehicle repair learners

Improve safety and efficiency during repair tasks.

---

## Author

Aastha Jadhav
