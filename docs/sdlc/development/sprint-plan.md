# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

EPIC-001 Account sign-up, login and session security + EPIC-003 Task management

Capacity: 30 points · Committed: 20

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Sign up with email and password | 5 | backend-agent | — |
| US-002 | Story | Log in and log out | 5 | backend-agent | US-001 |
| US-007 | Story | Create a task | 3 | backend-agent | US-002 |
| US-009 | Story | Mark a task done or not done | 2 | frontend-agent | US-007 |
| US-008 | Story | Edit a task | 3 | backend-agent | US-007 |
| US-010 | Story | Delete a task | 2 | frontend-agent | US-007 |

## Sprint 2: Sprint 2

EPIC-002 Private personal task list + EPIC-004 Task list home screen, filter and sort + EPIC-006 Setup and user documentation

Capacity: 30 points · Committed: 17

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-004 | Story | See only my own tasks | 3 | backend-agent | US-002, US-007 |
| US-011 | Story | Task list home screen | 3 | frontend-agent | US-002, US-007 |
| US-012 | Story | Filter tasks by status | 2 | frontend-agent | US-011, US-009 |
| US-013 | Story | Sort tasks by due date | 3 | frontend-agent | US-011 |
| US-015 | Story | Setup guide | 3 | devops-agent | US-002 |
| US-006 | Story | Guidance on sensitive information | 1 | frontend-agent | US-007 |
| US-016 | Story | User guide | 2 | frontend-agent | US-008, US-009, US-010, US-012, US-013, US-006 |

## Sprint 3: Sprint 3

Non-functional requirements and validation

Capacity: 30 points · Committed: 11

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-003 | Story | Session expiry and credential protection | 5 | security-agent | US-002 |
| US-014 | Story | Use the app on desktop and mobile browsers | 5 | frontend-agent | US-001, US-011 |
| US-005 | Story | No sharing or assignment | 1 | frontend-agent | US-011 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
