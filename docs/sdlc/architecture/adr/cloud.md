<!-- sdlc:auto:start adr -->
# ADR-0004: Use Google Cloud for Cloud

Status: Accepted  
Date: 2026-12-18

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- Google Cloud

## Decision Outcome

Chosen option: Google Cloud, because Compute Engine VM for the API container, Cloud SQL for the database, Firebase Hosting for the SPA, Artifact Registry, Secret Manager and Workload Identity Federation for deploys. HTTPS comes from Firebase Hosting and a Google-managed certificate on the load balancer.

## Consequences

A single VM has no automatic failover. Acceptable for this scale and scope.
<!-- sdlc:auto:end adr -->