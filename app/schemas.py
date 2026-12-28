from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl, field_validator
from typing import Optional, Literal

Status = Literal["Applied", "Interview", "Selected", "Rejected", "On Hold"]


class UserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=50)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, value: str) -> str:
        value = " ".join(value.split())
        allowed_separators = {" ", "-", "'", "."}
        if len(value) < 2 or not all(
            character.isalpha() or character in allowed_separators
            for character in value
        ) or not any(character.isalpha() for character in value):
            raise ValueError(
                "Full name must contain only letters, spaces, hyphens, apostrophes or periods"
            )
        return value


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ApplicationCreate(BaseModel):
    company_name: str = Field(min_length=1, max_length=150)
    job_title: str = Field(min_length=1, max_length=150)
    location: Optional[str] = Field(default=None, max_length=150)
    job_type: Optional[str] = Field(default=None, max_length=50)
    status: Status = "Applied"
    applied_date: date = Field(default_factory=date.today)
    interview_date: Optional[date] = None
    job_url: Optional[str] = Field(default=None, max_length=500)
    notes: Optional[str] = None


class ApplicationUpdate(BaseModel):
    company_name: Optional[str] = Field(default=None, min_length=1, max_length=150)
    job_title: Optional[str] = Field(default=None, min_length=1, max_length=150)
    location: Optional[str] = Field(default=None, max_length=150)
    job_type: Optional[str] = Field(default=None, max_length=50)
    status: Optional[Status] = None
    applied_date: Optional[date] = None
    interview_date: Optional[date] = None
    job_url: Optional[str] = Field(default=None, max_length=500)
    notes: Optional[str] = None


class ApplicationOut(BaseModel):
    id: int
    company_name: str
    job_title: str
    location: Optional[str]
    job_type: Optional[str]
    status: str
    applied_date: date
    interview_date: Optional[date]
    job_url: Optional[str]
    notes: Optional[str]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class DashboardStats(BaseModel):
    total: int
    applied: int
    interviews: int
    selected: int
    rejected: int
