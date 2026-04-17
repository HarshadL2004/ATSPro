
from typing import Optional

from fastapi import FastAPI, UploadFile, File, HTTPException, status, Body
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import tempfile

from models.resume_model import analyze_resume

app = FastAPI(
    title="Resume Analyzer API",
    version="1.0.0",
    description="Analyze PDF resumes and return ATS/skill insights."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"status": "ok", "message": "Resume Analyzer is running."}

@app.post("/analyze")
async def analyze(
    resume: Optional[UploadFile] = File(None),
    file_path: Optional[str] = Body(None),
):
    if resume is None and not file_path:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide either a PDF upload or a file_path in the request body.",
        )

    temp_file_path = None
    try:
        if resume:
            if resume.content_type != "application/pdf":
                raise HTTPException(
                    status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                    detail="Only PDF file uploads are supported.",
                )

            suffix = Path(resume.filename).suffix or ".pdf"
            with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
                temp_file_path = tmp.name
                tmp.write(await resume.read())

            return analyze_resume(temp_file_path)

        return analyze_resume(file_path)

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Resume analysis failed: {exc}",
        )
    finally:
        if temp_file_path:
            try:
                Path(temp_file_path).unlink()
            except OSError:
                pass
