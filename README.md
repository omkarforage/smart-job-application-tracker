# CareerTrack — Smart Job Application Tracker

A full-stack portfolio project built with **Python, FastAPI, MySQL, SQLAlchemy, HTML, CSS and JavaScript**.

## Features

- User registration and login
- Argon2 password hashing and JWT authentication
- User-specific job application records
- Create, read, update and delete applications
- Search by company or job title
- Filter by application status
- Dashboard statistics
- Interview date and notes tracking
- Interactive API documentation at `/docs`

## Architecture

Browser (HTML/CSS/JavaScript) → FastAPI REST API → SQLAlchemy ORM → MySQL.

## Requirements

- Python 3.10+
- MySQL 8+
- Git
- Optional: Docker Desktop

## Run locally

### 1. Clone and enter the project

```bash
git clone https://github.com/YOUR-USERNAME/smart-job-application-tracker.git
cd smart-job-application-tracker
```

### 2. Create and activate a virtual environment

Windows PowerShell:

```powershell
py -m venv .venv
.venv\\Scripts\\Activate.ps1
```

macOS/Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install packages

```bash
pip install -r requirements.txt
```

### 4. Create the MySQL database

Open MySQL Workbench or the MySQL command line and run:

```sql
CREATE DATABASE job_tracker;
CREATE USER 'tracker_user'@'localhost' IDENTIFIED BY 'tracker_password';
GRANT ALL PRIVILEGES ON job_tracker.* TO 'tracker_user'@'localhost';
FLUSH PRIVILEGES;
```

If you use a different MySQL username, password, host or database, update `DATABASE_URL`.

### 5. Configure environment variables

Copy `.env.example` to `.env` and set values. Install `python-dotenv` if you want automatic `.env` loading, then add `load_dotenv()` near the top of `app/database.py` and `app/security.py`. Alternatively, set environment variables in your terminal before starting the server.

PowerShell example:

```powershell
$env:DATABASE_URL="mysql+pymysql://tracker_user:tracker_password@localhost:3306/job_tracker"
$env:SECRET_KEY="replace-this-with-a-long-random-secret"
```

### 6. Start the application

```bash
uvicorn app.main:app --reload
```

Open:

- Frontend: http://127.0.0.1:8000
- API docs: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health

The tables are created automatically on first start. For a larger production project, use Alembic migrations instead of `create_all`.

## Run MySQL with Docker

If Docker Desktop is installed and running:

```bash
docker compose up -d db
```

Wait until the database health check passes, then activate your Python environment and run the FastAPI command above. The local Docker database credentials match the default `DATABASE_URL`.

To stop the database:

```bash
docker compose down
```

To also remove its stored data:

```bash
docker compose down -v
```

## API reference

All application endpoints except registration and login require:

`Authorization: Bearer YOUR_ACCESS_TOKEN`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Current user |
| POST | `/api/applications` | Create application |
| GET | `/api/applications` | List applications |
| GET | `/api/applications?search=python` | Search |
| GET | `/api/applications?status=Interview` | Filter |
| GET | `/api/applications/stats` | Dashboard statistics |
| GET | `/api/applications/{id}` | Get one application |
| PUT | `/api/applications/{id}` | Update application |
| DELETE | `/api/applications/{id}` | Delete application |

Allowed statuses: `Applied`, `Interview`, `Selected`, `Rejected`, `On Hold`.

## Test the API manually

1. Open `/docs`.
2. Run `POST /api/auth/register` with:

```json
{
  "full_name": "Demo User",
  "email": "demo@example.com",
  "password": "DemoPass123!"
}
```

3. Run `POST /api/auth/login` with the same email and password.
4. Copy `access_token` from the response.
5. Click **Authorize** and enter the token as a Bearer token.
6. Try `POST /api/applications`:

```json
{
  "company_name": "Example Technologies",
  "job_title": "Python Developer Intern",
  "location": "Pune",
  "job_type": "Internship",
  "status": "Applied",
  "applied_date": "2026-12-28",
  "interview_date": null,
  "job_url": "https://example.com/jobs",
  "notes": "Applied through company careers page."
}
```

7. Test list, stats, update and delete endpoints.

## Automated test

```bash
pytest -q
```

The included starter test checks the health endpoint. Add isolated database tests for registration, authentication, ownership and CRUD before presenting the project as fully tested.

## GitHub

```bash
git init
git add .
git commit -m "Build Smart Job Application Tracker with FastAPI and MySQL"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/smart-job-application-tracker.git
git push -u origin main
```

Do not commit `.env`, real passwords, database credentials or production secrets.

## Deployment outline

This app can be deployed as a Dockerized web service with a managed MySQL database.

1. Provision a managed MySQL 8 database with your hosting provider.
2. Push the project to GitHub.
3. Create a Docker web service from the repository.
4. Set `DATABASE_URL` to the provider's private MySQL connection string.
5. Set `SECRET_KEY` to a long, random secret.
6. Set `ACCESS_TOKEN_EXPIRE_MINUTES` as desired.
7. Ensure the host allows the service to listen on `0.0.0.0` and its supplied `PORT`.
8. Deploy and test `/health`, `/docs`, registration, login and application CRUD.
9. Use HTTPS and restrict database network access to the application service.

**Production hardening before public use:** use Alembic migrations, a strong secret manager, secure token storage (prefer an HttpOnly Secure SameSite cookie for browser sessions), login rate limiting, stricter CORS if frontend/backend are separated, database backups, logging, and automated tests. The starter currently stores the JWT in browser localStorage for learning convenience; that is not the strongest production browser security design.

## Resume description

**Smart Job Application Tracker | Python, FastAPI, MySQL, SQLAlchemy, JavaScript**

- Built a full-stack job application tracking platform using FastAPI and MySQL.
- Developed RESTful APIs for user authentication and job application CRUD operations.
- Implemented JWT authentication and Argon2 password hashing.
- Integrated SQLAlchemy ORM and designed relational database models.
- Developed a responsive frontend with search, status filters and dashboard statistics.
- Tested endpoints using Swagger UI and automated tests using pytest.

Only include features you have personally run and verified.

## Interview questions to prepare

1. What is FastAPI, and why did you choose it?
2. What is a REST API?
3. What is the difference between GET, POST, PUT and DELETE?
4. What is Pydantic used for?
5. What is SQLAlchemy?
6. What is an ORM?
7. What is the difference between MySQL and SQLite?
8. What is JWT authentication?
9. Why should passwords be hashed?
10. What is the purpose of a foreign key?
11. How did you connect FastAPI to MySQL?
12. What is dependency injection in FastAPI?
13. How does your application prevent one user from viewing another user's applications?
14. What is the difference between 401, 403, 404 and 500 HTTP errors?
15. How did you test your APIs?
16. What is pagination, and why is it useful?
17. How does your dashboard calculate application statistics?
18. What is Docker, and why is it useful?
19. What happens when a user submits the application form?
20. What would you improve before deploying this project for production?
