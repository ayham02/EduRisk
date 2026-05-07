import torch
import torch.nn as nn
import numpy as np
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import pipeline
from contextlib import asynccontextmanager

# ── Model Definition ──────────────────────────────────────────────────────────
class DropoutMLP(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(3, 64),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(64, 1),
            nn.Sigmoid()
        )
    def forward(self, x):
        return self.net(x).squeeze()

# ── Global State ──────────────────────────────────────────────────────────────
model = None
scaler = None
classifier = None

FEEDBACK_MAP = {
    ("HIGH", "Disengaged"): "Immediate intervention needed. Reach out personally and simplify workload.",
    ("HIGH", "Confused"):   "Student is struggling. Assign a mentor and provide extra resources.",
    ("HIGH", "Engaged"):    "Motivated but overwhelmed. Offer structured support and check deadlines.",
    ("MEDIUM", "Disengaged"): "Monitor closely. Encourage participation before disengagement worsens.",
    ("MEDIUM", "Confused"):   "Provide clarifying materials. Schedule an optional Q&A session.",
    ("MEDIUM", "Engaged"):    "Student shows potential. Continue encouragement and regular check-ins.",
    ("LOW",  "Disengaged"): "While risk is low, follow up to understand lack of engagement.",
    ("LOW",  "Confused"):   "Strong academic performance. Offer advanced resources or peer mentoring.",
    ("LOW",  "Engaged"):    "Student is on track. Keep engagement high with challenges.",
}

# ── Lifespan ──────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, scaler, classifier

    # Load MLP
    model = DropoutMLP()
    model.load_state_dict(torch.load("dropout_model.pth", map_location="cpu"))
    model.eval()

    # Load scaler
    scaler = joblib.load("scaler.pkl")

    # Load zero-shot classifier
    classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

    print("✅ All models loaded.")
    yield

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(title="EduRisk API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Schema ────────────────────────────────────────────────────────────────────
class PredictRequest(BaseModel):
    message: str
    submission_count: float
    avg_score: float
    total_clicks: float

# ── Endpoint ──────────────────────────────────────────────────────────────────
@app.post("/predict")
def predict(req: PredictRequest):
    try:
        # Scale numeric features using DataFrame
        sample_df = pd.DataFrame(
            [[req.submission_count, req.avg_score, req.total_clicks]],
            columns=["submission_count", "avg_score", "total_clicks"]
        )
        scaled = scaler.transform(sample_df)
        tensor = torch.tensor(scaled, dtype=torch.float32)

        # MLP inference
        with torch.no_grad():
            prob = model(tensor).item()

        # Determine risk level based on probability thresholds
        if prob >= 0.6:
            dropout_risk = "HIGH"
        elif prob >= 0.35:
            dropout_risk = "MEDIUM"
        else:
            dropout_risk = "LOW"

        # NLP zero-shot classification
        result = classifier(req.message, candidate_labels=["Engaged", "Confused", "Disengaged"])
        engagement = result["labels"][0]

        feedback = FEEDBACK_MAP.get((dropout_risk, engagement), "No feedback available.")

        return {
            "dropout_risk": dropout_risk,
            "dropout_probability": round(prob, 4),
            "engagement": engagement,
            "feedback": feedback,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
