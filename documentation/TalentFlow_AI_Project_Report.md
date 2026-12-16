
# TalentFlow AI
## AI-Powered Recruitment and Talent Management Platform

**Project Report**

**Project Name:** TalentFlow AI  
**Project Domain:** Cloud Computing, DevOps and Recruitment Technology  
**Frontend:** Next.js, TypeScript, Tailwind CSS  
**Backend:** Next.js API Routes  
**Database:** PostgreSQL  
**ORM:** Prisma  
**Containerization:** Docker and Docker Compose  
**CI/CD:** GitHub Actions  
**Container Registry:** GitHub Container Registry (GHCR)

---

# 1. Project Overview

TalentFlow AI is a web-based recruitment and talent management platform designed to simplify and streamline the recruitment lifecycle.

The platform provides separate functionality for candidates and recruiters. Candidates can register, explore available job opportunities, submit applications and upload resumes. Recruiters can create job postings, review applications, screen resumes and schedule interviews.

The project combines modern web development technologies with database management, containerization and CI/CD automation.

# 2. Problem Statement

Traditional recruitment processes often involve manual job posting, application management, resume review and interview coordination.

These activities can become time-consuming and difficult to manage as the number of candidates and job openings increases.

TalentFlow AI aims to provide a centralized platform to manage these activities efficiently through a structured digital workflow.

# 3. Project Objectives

- Develop a centralized recruitment platform.
- Provide candidate and recruiter authentication.
- Enable recruiters to create and manage job postings.
- Allow candidates to apply for jobs.
- Support PDF resume uploads.
- Implement rule-based resume screening.
- Enable interview scheduling.
- Store recruitment data in PostgreSQL.
- Containerize the application using Docker.
- Automate build and deployment-image publishing using GitHub Actions.

# 4. Technology Stack

| Category | Technology |
|---|---|
| Frontend | Next.js, React.js |
| Programming Language | TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, Jose, bcryptjs |
| Resume Processing | pdf-parse |
| Containerization | Docker |
| Container Orchestration | Docker Compose |
| CI/CD | GitHub Actions |
| Container Registry | GitHub Container Registry |
| Version Control | Git and GitHub |
| Runtime | Node.js |

# 5. System Architecture

The application follows a web-based client-server architecture.

1. Candidates and recruiters interact with the Next.js frontend.
2. Frontend requests are handled by Next.js API routes.
3. Authentication is managed using JWT-based sessions.
4. Prisma ORM communicates with PostgreSQL.
5. Resume files are stored in application storage.
6. Docker packages the application into a container.
7. GitHub Actions automates validation, build and image publishing.
8. GitHub Container Registry stores the published container image.

## Architecture Diagram

```mermaid
flowchart TD
    A[Candidate] --> B[Next.js Frontend]
    C[Recruiter] --> B
    B --> D[Next.js API Routes]
    D --> E[JWT Authentication]
    D --> F[Prisma ORM]
    F --> G[(PostgreSQL Database)]
    D --> H[Resume Storage]
    D --> I[Resume Screening]
    J[GitHub Repository] --> K[GitHub Actions]
    K --> L[Build and Validation]
    K --> M[Docker Image]
    M --> N[GitHub Container Registry]
```

# 6. Major Application Modules

## 6.1 User Authentication

- Candidate and recruiter registration.
- Secure password hashing using bcryptjs.
- JWT-based authentication.
- Login and logout functionality.
- Role-based access control.

## 6.2 Job Management

Recruiters can:
- Create job postings.
- Add job descriptions and locations.
- Specify employment types.
- Manage job status.

Candidates can:
- View available jobs.
- Review job descriptions.
- Apply for open positions.

## 6.3 Application Management

- Candidates can submit applications.
- Duplicate applications are restricted.
- Recruiters can view applications.
- Application status can be updated.
- Supported statuses include Applied, Under Review, Shortlisted, Rejected and Hired.

## 6.4 Resume Management

- Candidates can upload PDF resumes.
- File size is restricted to 5 MB.
- Uploaded resume information is stored in PostgreSQL.
- Resume files are stored in application storage.
- Authorized users can access resume downloads.

## 6.5 Resume Screening

The platform includes a rule-based resume screening module.

It extracts text from uploaded PDF resumes and compares identified technical skills against the job description.

The screening process produces:
- Matching skills.
- Missing skills.
- Match percentage.
- Screening recommendation.

**Implementation note:** The current screening module uses keyword-based matching. It is not a production generative-AI model.

## 6.6 Interview Scheduling

Recruiters can schedule interviews for submitted applications.

The module supports:
- Interview date and time.
- Online and offline interview modes.
- Meeting links for online interviews.
- Interview status tracking.

# 7. Database Design

PostgreSQL is used as the relational database.

Prisma ORM manages database models and queries.

Major database entities:

| Model | Purpose |
|---|---|
| User | Stores user and authentication details |
| CandidateProfile | Stores candidate information |
| Job | Stores job postings |
| Application | Connects candidates with jobs |
| Resume | Stores resume metadata |
| Interview | Stores interview schedules |

Relationships:
- A User can have a CandidateProfile.
- A recruiter can create multiple Jobs.
- A CandidateProfile can submit multiple Applications.
- A Job can receive multiple Applications.
- A CandidateProfile can upload multiple Resumes.
- An Application can have one Interview.

# 8. Security Implementation

The project includes the following security measures:

- Password hashing using bcryptjs.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Role-based API authorization.
- Recruiter ownership checks for job and application operations.
- Resume file type validation.
- Resume file size validation.
- Environment variables for sensitive configuration.
- Git ignore rules to prevent committing environment secrets and uploaded resumes.

# 9. Docker Containerization

Docker is used to package the Next.js application into a portable container.

The project includes:
- Multi-stage Dockerfile.
- Dependency installation stage.
- Application build stage.
- Production runtime stage.
- Docker Compose configuration.
- Persistent named volume for uploaded resumes.
- PostgreSQL connectivity through Docker networking configuration.

The application container was built and executed successfully in the local Docker environment.

# 10. CI/CD Pipeline

GitHub Actions automates the project's validation and container publishing workflows.

## CI Pipeline

The CI workflow performs:

1. Repository checkout.
2. Node.js environment setup.
3. Dependency installation.
4. Prisma client generation.
5. TypeScript validation.
6. Next.js production build.

## Docker Publishing Pipeline

The Docker publishing workflow performs:

1. Repository checkout.
2. Docker Buildx setup.
3. GitHub Container Registry authentication.
4. Docker image build.
5. Image publishing to GHCR.

**Result:** Both GitHub Actions workflows completed successfully, and the Docker image was published to GitHub Container Registry.

# 11. Testing and Results

The following application functions were implemented and tested during development:

| Test Area | Result |
|---|---|
| Application build | Successful |
| TypeScript validation | Successful |
| Database connectivity | Verified |
| User authentication | Verified |
| Job creation | Verified |
| Candidate job application | Verified |
| Application status update | Verified |
| Resume upload interface | Verified |
| Interview scheduling | Verified |
| Interview database record | Verified |
| Docker application startup | Successful |
| GitHub Actions CI pipeline | Successful |
| Docker image publishing | Successful |

**Pending verification:** Complete end-to-end resume screening and resume download testing.

# 12. AWS Cloud Architecture – Proposed Implementation

The project architecture can be extended using AWS services for scalable cloud deployment.

Proposed AWS services:

| AWS Service | Proposed Purpose |
|---|---|
| Amazon VPC | Network isolation |
| IAM | Identity and access management |
| Amazon EC2 | Application hosting |
| Application Load Balancer | Traffic distribution |
| Auto Scaling | Application scaling |
| Amazon RDS | Managed PostgreSQL database |
| Amazon S3 | Resume file storage |
| AWS Lambda | Serverless processing |
| Amazon SQS | Asynchronous task processing |
| Amazon SNS | Notifications |
| Amazon CloudWatch | Monitoring and logging |
| Amazon Route 53 | DNS management |
| Amazon CloudFront | Content delivery |
| AWS CloudTrail | Activity auditing |
| Terraform | Infrastructure as Code |

**Important:** The AWS architecture is a proposed extension. The application has not yet been deployed to AWS.

# 13. Future Enhancements

- Integrate an AI-powered resume analysis model.
- Deploy the application on AWS.
- Migrate resume storage to Amazon S3.
- Use Amazon RDS for managed database hosting.
- Implement asynchronous resume processing with SQS and Lambda.
- Integrate email and interview notifications.
- Add advanced recruitment analytics.
- Implement monitoring and alerting.
- Add automated cloud infrastructure provisioning using Terraform.

# 14. Conclusion

TalentFlow AI demonstrates the development of a modern recruitment management platform using Next.js, TypeScript, PostgreSQL and Prisma.

The project implements important recruitment workflows, including user authentication, job management, candidate applications, resume uploads, rule-based resume screening and interview scheduling.

It also demonstrates practical DevOps concepts through Docker containerization, GitHub Actions CI/CD automation and container image publishing to GitHub Container Registry.

The project provides a foundation for future cloud deployment and AI-powered recruitment enhancements.

---

**Project:** TalentFlow AI  
**Domain:** Cloud Computing, DevOps and Recruitment Management  
**Documentation Status:** Development and local containerization completed; AWS deployment remains proposed.
