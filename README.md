# EduRisk — Student Dropout Predictor

A full-stack ML web app that predicts student dropout risk using a PyTorch MLP model and HuggingFace NLP classification.

---

## Project Structure

```
edurisk/
├── backend/
│   ├── main.py                    # FastAPI app
│   ├── requirements.txt
│   ├── mlp_dropout_predictor.pth  # ← place your model here
│   └── scaler.pkl                 # ← place your scaler here
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    └── package.json
```

---

## Backend Setup

### 1. Place your model files
Copy `mlp_dropout_predictor.pth` and `scaler.pkl` into the `backend/` directory.

### 2. Install dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 3. Start the server
```bash
uvicorn main:app --reload
```

API will run at → `http://localhost:8000`

Interactive docs → `http://localhost:8000/docs`

---

## Frontend Setup

### 1. Install dependencies
```bash
cd frontend
npm install
```

### 2. Start the dev server
```bash
npm start
```

App will run at → `http://localhost:3000`

---

## API Reference

### POST `/predict`

**Request body:**
```json
{
  "message": "string",
  "submission_count": 150,
  "avg_score": 65.0,
  "total_clicks": 800,
  "forumng": 0
}
```

**Response:**
```json
{
  "dropout_risk": "HIGH",
  "dropout_probability": 0.84,
  "engagement": "Disengaged",
  "feedback": "Immediate intervention needed. Reach out personally and simplify workload."
}
```

---

## Features

| Feature | Description |
|---|---|
| Dropout Risk Badge | RED = HIGH, GREEN = LOW |
| Probability Bar | Animated progress bar |
| Engagement Tag | Color-coded: Engaged / Confused / Disengaged |
| Feedback Card | Personalised intervention recommendation |
| Quick Profiles | 5 pre-defined student behaviour presets |
| History Panel | Stores up to 50 predictions per session |
| Export CSV | Download all predictions as a spreadsheet |
| Dark Mode | Toggle with persistent preference |

---

## Notes

- The zero-shot NLP model (`facebook/bart-large-mnli`) is downloaded automatically on first startup (~1.5 GB). Ensure a stable internet connection.
- On CPU inference, the NLP model may take 5–15 seconds per request. Use a GPU environment for production.
- CORS is configured for `http://localhost:3000`. Update `allow_origins` in `main.py` for production deployment.
