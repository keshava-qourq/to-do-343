# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Users create an account and sign in with email and password, so each person has a private task list. Covers sign-up, login/logout, session expiry and credential protection.

- Goal: email/password accounts giving each user a private task list.
- Assumption: email and password is the only sign-in method in this version; no SSO or corporate directory integration.
- Stack, hosting and data store are left to engineering defaults.
- Stories: US-001, US-002, US-003 (15 points in total).
- Plan roles: backend-agent (US-001, US-002), security-agent (US-003).
- Sprint 1 goal names this epic.

**Related:** US-001, US-002, US-003

### EPIC-002 · approved · source: planning:EPIC-002

Each user sees and manages only their own tasks. Lists are never shared and tasks cannot be assigned to other users.

- Goal: private, per-user task lists with no sharing or assignment.
- Assumption: the app is general purpose and holds no operational, grid or customer consumption data. Users are advised not to enter sensitive operational information in tasks.
- Assumption: energy-sector regulations (NERC CIP, NIS2, IEC 62443, consumption-data privacy) do not apply. The input says this should be confirmed with the organisation's compliance or security team, because staff may still enter sensitive information.
- Stories: US-004, US-005, US-006 (5 points in total).
- Plan roles: backend-agent (US-004), frontend-agent (US-005, US-006).
- Sprint 2 goal names this epic.

**Related:** US-004, US-005, US-006

### EPIC-003 · approved · source: planning:EPIC-003

Users create, edit, complete and delete their own tasks. A task has a required title, optional notes, an optional due date and a done/not-done status.

- Goal: full lifecycle management of a user's own tasks.
- Assumption: title, notes, due date and done/not-done status are the full task model in this version.
- Stories: US-007, US-008, US-009, US-010 (10 points in total).
- Plan roles: backend-agent (US-007, US-008), frontend-agent (US-009, US-010).
- Sprint 1 goal names this epic.

**Related:** US-007, US-008, US-009, US-010

### EPIC-004 · approved · source: planning:EPIC-004

The task list is the home screen after login. Users can filter by status and sort by due date.

- Goal: a home-screen task list with status filter and due-date sort.
- Exclusion: reminder emails and push notifications are not included in this version.
- Stories: US-011, US-012, US-013 (8 points in total).
- Plan role: frontend-agent for all three.
- Sprint 2 goal names this epic.

**Related:** US-011, US-012, US-013

### EPIC-005 · approved · source: planning:EPIC-005

The app is a responsive web app for desktop and mobile browsers.

- Goal: every screen adapts to desktop and mobile browsers.
- Out of scope: native mobile apps and offline field use. A responsive web app is the closest equivalent.
- Assumed scale: hundreds of users, no hard deadline.
- Stories: US-014 (5 points, frontend-agent).
- No sprint goal names this epic. Sprint 3's goal (non-functional requirements and validation) may be where it lands, but the input does not say so.

**Related:** US-014

### EPIC-006 · approved · source: planning:EPIC-006

Basic documentation so the app can be set up and used: a setup guide and a user guide.

- Goal: setup and user documentation.
- Hosting, stack and data store are left to engineering defaults.
- Examples must use placeholders for any credentials.
- Stories: US-015, US-016 (5 points in total).
- Plan roles: devops-agent (US-015), frontend-agent (US-016).
- Sprint 2 goal names this epic.

**Related:** US-015, US-016

### SPRINT-1 · approved · source: plan:SPRINT-1

Sprint 1 targets account sign-up, login and session security plus task management. Capacity is 30 points.

- Goal: EPIC-001 Account sign-up, login and session security + EPIC-003 Task management.
- Capacity: 30.
- Plan version 1 (approved).
- The plan items have no explicit sprint field. Per-sprint story membership is not stated in the input and is not inferred here.
- US-003 belongs to EPIC-001, but the input does not say which sprint it is scheduled in.

**Related:** EPIC-001, EPIC-003

### SPRINT-2 · approved · source: plan:SPRINT-2

Sprint 2 targets the private personal task list, the task list home screen with filter and sort, and setup and user documentation. Capacity is 30 points.

- Goal: EPIC-002 Private personal task list + EPIC-004 Task list home screen, filter and sort + EPIC-006 Setup and user documentation.
- Capacity: 30.
- Plan version 1 (approved).
- The plan items have no explicit sprint field. Per-sprint story membership is not stated in the input and is not inferred here.

**Related:** EPIC-002, EPIC-004, EPIC-006

### SPRINT-3 · approved · source: plan:SPRINT-3

Sprint 3 is goaled on non-functional requirements and validation. Capacity is 30 points.

- Goal: Non-functional requirements and validation.
- Capacity: 30.
- Plan version 1 (approved).
- The goal names no epic. EPIC-005 (Responsive web layout) is not named in any sprint goal, and the input does not state its sprint.
- Total story points across the plan are 48 against 90 points of combined sprint capacity.
<!-- sdlc:auto:end narrative -->
