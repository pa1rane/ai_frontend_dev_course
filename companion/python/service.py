from fastapi import FastAPI
from pydantic import BaseModel, Field
from joblib import load
from pathlib import Path
app = FastAPI()
# Only load the trusted file created by your local training script.
model = load(Path(__file__).with_name("model.joblib"))
class Ticket(BaseModel):
    text: str = Field(min_length=1, max_length=2000)
@app.post("/classify")
def classify(ticket: Ticket):
    return {"label": str(model.predict([ticket.text])[0]), "version": "course-v1"}
