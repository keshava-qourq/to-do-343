# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to Firebase Hosting. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web frontend | Firebase Hosting | Static build of the React 19 SPA, HTTPS enforced, built with VITE_API_BASE_URL pointing at the API origin | Managed CDN, no configuration | dev |
| API HTTPS endpoint | Google Cloud external HTTPS load balancer with Google-managed certificate | Terminates TLS on the API's own hostname and forwards to the VM over the VPC | Managed | dev |
| API server | Compute Engine VM | One Docker container running FastAPI 0.115 under uvicorn, image pulled from Artifact Registry | Single VM, enough for hundreds of users. Machine size can be raised later. | dev |
| Database | Cloud SQL for PostgreSQL 16 | Managed PostgreSQL 16, private IP, encryption at rest, automated backups | Single small instance | dev |
| Container registry | Artifact Registry | Stores the API Docker image | Managed | dev |
| Secrets and settings | Secret Manager | Holds DATABASE_URL and other settings, read by the VM service account at start | Managed | dev |
| CI/CD | GitHub Actions with Workload Identity Federation | Builds and pushes the image, deploys the SPA to Firebase Hosting and rolls out the API container, with no long-lived keys | n/a | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://p4dd802ca2b79.web.app

**Backend URL:** https://34-105-199-79.sslip.io/apps/4dd802ca2b79/

**Database:** PostgreSQL · app

**Version:** 23780b7aa575

**Commit:** `23780b7`

**Finished:** 2026-12-18
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_Web_frontend["Web frontend<br/>Firebase Hosting"]
  n_API_HTTPS_endpoint["API HTTPS endpoint<br/>Google Cloud external HTTPS load balancer with Google-managed certificate"]
  n_API_server["API server<br/>Compute Engine VM"]
  n_Database["Database<br/>Cloud SQL for PostgreSQL 16"]
  n_Container_registry["Container registry<br/>Artifact Registry"]
  n_Secrets_and_settings["Secrets and settings<br/>Secret Manager"]
  n_CI_CD["CI/CD<br/>GitHub Actions with Workload Identity Federation"]
  n_Web_frontend -->|"HTTPS (cross-origin, Bearer token)"| n_API_HTTPS_endpoint
  n_API_HTTPS_endpoint -->|"HTTP over private VPC"| n_API_server
  n_API_server -->|"PostgreSQL over TLS, private IP"| n_Database
  n_CI_CD -->|"HTTPS (Workload Identity Federation)"| n_Container_registry
  n_API_server -->|"HTTPS (image pull)"| n_Container_registry
  n_CI_CD -->|"HTTPS (deploy)"| n_Web_frontend
```
<!-- sdlc:auto:end topology -->
