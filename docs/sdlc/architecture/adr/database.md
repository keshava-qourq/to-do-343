<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-18

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16

## Decision Outcome

Chosen option: PostgreSQL 16, because Simple relational records owned by one user. Filtering by status and sorting by due date with NULLS LAST are plain SQL, and the same database holds sessions, so no cache or extra store is needed. Runs as Cloud SQL for PostgreSQL.

## Consequences

A managed instance has a fixed monthly cost, small against the $500 budget.
<!-- sdlc:auto:end adr -->