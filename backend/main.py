from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from model_service import analyze_abstract

app = FastAPI(title="Research Abstract Grader API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class AbstractRequest(BaseModel):
    abstract: str


@app.get("/")
def home():
    return {"status": "ok", "message": "Abstract Grader Backend Running"}


@app.post("/api/analyze")
def analyze_endpoint(req: AbstractRequest):
    return analyze_abstract(req.abstract)