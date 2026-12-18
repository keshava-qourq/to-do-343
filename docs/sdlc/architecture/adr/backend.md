<!-- sdlc:auto:start adr -->
# ADR-0002: Use FastAPI 0.115 for Backend

Status: Accepted  
Date: 2026-12-18

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- FastAPI 0.115

## Decision Outcome

Chosen option: FastAPI 0.115, because Small API surface (auth plus task CRUD). Pydantic validation gives clear error messages, and a dependency resolves the current user so every task query is scoped to that user.

## Consequences

Server-side sessions add one database lookup per request. This is acceptable at hundreds of users.
<!-- sdlc:auto:end adr -->