<!-- sdlc:auto:start adr -->
# ADR-0001: Use React 19 for Frontend

Status: Accepted  
Date: 2026-12-18

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React 19

## Decision Outcome

Chosen option: React 19, because A single-screen task list with instant filter and sort and a responsive layout. Stored in a SPA hosted on Firebase Hosting, with the API base URL read from VITE_API_BASE_URL.

## Consequences

A client-rendered SPA needs the token kept in browser storage. This is mitigated by server-side idle expiry and revocation, and by not rendering user-supplied text as HTML.
<!-- sdlc:auto:end adr -->