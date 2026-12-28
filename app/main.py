from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from app.database import Base, engine
from app.routers import auth, applications

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Smart Job Application Tracker API",
    description="A portfolio project built with FastAPI, MySQL and vanilla JavaScript.",
    version="1.0.0",
)

app.include_router(auth.router)
app.include_router(applications.router)

frontend_dir = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy", "message": "Job Tracker API is running"}
