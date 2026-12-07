"""FastAPI microservice for job description cleaning, keyword extraction, and CV matching."""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from app.nlp_engine import compare_cv_to_job

app = FastAPI(
    title="ATS CV Generator NLP Service",
    version="1.0.0",
    description="Keyword extraction, normalisation, and CV-to-job matching service.",
)


class AnalyseRequest(BaseModel):
    cv_text: str = Field(default="")
    cv_skills: list[str] = Field(default_factory=list)
    job_description: str = Field(..., min_length=20)


class AnalyseResponse(BaseModel):
    match_percentage: int
    matched_count: int
    total_keywords: int
    matched_keywords: list[str]
    missing_keywords: list[str]
    suggested_terms: list[str]


@app.get("/health")
def health():
    return {"status": "ok", "service": "ats-cv-generator-nlp"}


@app.post("/analyse", response_model=AnalyseResponse)
def analyse(payload: AnalyseRequest):
    if not payload.job_description.strip():
        raise HTTPException(status_code=400, detail="Job description cannot be empty")
    return compare_cv_to_job(
        cv_text=payload.cv_text,
        cv_skills=payload.cv_skills,
        job_description=payload.job_description,
    )
