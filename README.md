
# TalentFlow AI
### AI-Powered Recruitment & Talent Management Platform

TalentFlow AI is a web-based recruitment management platform designed to streamline hiring workflows, candidate applications, resume management, screening and interview scheduling.

## Key Features

- Candidate and recruiter authentication
- Job creation and job browsing
- Online job applications
- Candidate profile management
- PDF resume upload and download
- Rule-based resume screening and skill matching
- Application status management
- Interview scheduling
- PostgreSQL database integration

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Next.js API Routes |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, Jose, bcryptjs |
| Resume Processing | PDF Parse |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Container Registry | GitHub Container Registry |

## Application Architecture

```mermaid
flowchart TD
    A[Candidate / Recruiter] --> B[Next.js Frontend]
    B --> C[Next.js API Routes]
    C --> D[JWT Authentication]
    C --> E[Prisma ORM]
    E --> F[(PostgreSQL Database)]
    C --> G[Resume PDF Storage]
    C --> H[PDF Text Extraction]
    H --> I[Rule-Based Skill Matching]
    J[GitHub Repository] --> K[GitHub Actions CI]
    K --> L[TypeScript Check]
    L --> M[Next.js Build]
    J --> N[Docker Publish Workflow]
    N --> O[GitHub Container Registry]
```

## Recruitment Workflow

1. Recruiter registers and logs in.
2. Recruiter creates job openings.
3. Candidate registers and completes their profile.
4. Candidate browses jobs and submits applications.
5. Candidate uploads a PDF resume.
6. Recruiter reviews applications and screening results.
7. Recruiter updates application status.
8. Recruiter schedules interviews.

## Docker Setup

Build the application image:

```bash
docker compose build
```

Start the application:

```bash
docker compose up -d
```

View container logs:

```bash
docker compose logs --tail 50
```

## CI/CD Pipeline

GitHub Actions automates:

- Repository checkout
- Node.js environment setup
- Dependency installation
- Prisma Client generation
- TypeScript validation
- Next.js production build
- Docker image build and publishing to GHCR

## Project Status

- Core recruitment workflows implemented.
- PostgreSQL integration implemented.
- Docker containerization completed.
- CI pipeline successfully executed.
- Docker publishing workflow successfully executed.
- AWS deployment is a planned next phase.

## Important Note

Resume screening currently uses PDF text extraction and rule-based keyword matching. It is not a production generative-AI screening model.

## Future Enhancements

- AWS cloud deployment
- Amazon S3 resume storage
- AWS RDS PostgreSQL
- Application Load Balancer and Auto Scaling
- AI-based semantic resume matching
- Email and interview notifications
- Enhanced monitoring and security

## Repository

https://github.com/harshita7004/TalentFlow-AI
