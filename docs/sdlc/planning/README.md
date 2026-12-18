# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### PLAN-EPIC-001 · approved · source: plan:EPIC-001

Account sign-up, login and session security. Users create an account and sign in with email and password so each person has a private task list.

- Assumption: email and password is the only sign-in method in this version. No SSO or corporate directory integration.
- Stack, hosting and data store are left to engineering defaults.

**Related:** US-001, US-002, US-003, NFR-001, NFR-002, NFR-003, NFR-004, NFR-005

### PLAN-EPIC-002 · approved · source: plan:EPIC-002

Private personal task list. Each user sees and manages only their own tasks, with no sharing and no assignment.

- Assumption: the app is general purpose and holds no operational, grid or customer consumption data. Users are advised not to enter sensitive operational information.
- Energy-sector regulations (NERC CIP, NIS2, IEC 62443, consumption-data privacy) are assumed not to apply.
- To confirm: the organisation's compliance or security team should confirm this, because staff may still enter sensitive information.

**Related:** US-004, US-005, US-006, NFR-006, NFR-007, NFR-008, NFR-009

### PLAN-EPIC-003 · approved · source: plan:EPIC-003

Task management. Users create, edit, complete and delete their own tasks.

- A task has a required title, optional notes, an optional due date and a done/not-done status.
- Assumption: these four fields are the full task model in this version.

**Related:** US-007, US-008, US-009, US-010, NFR-013

### PLAN-EPIC-004 · approved · source: plan:EPIC-004

Task list home screen, filter and sort. The task list is the landing screen after login, with status filtering and due-date sorting.

- Reminder emails and push notifications are not included in this version.

**Related:** US-011, US-012, US-013

### PLAN-EPIC-005 · approved · source: plan:EPIC-005

Responsive web layout. The app works as a responsive web app on desktop and mobile browsers.

- Native mobile apps and offline field use are out of scope. A responsive web app is the closest equivalent.
- Assumed scale: hundreds of users, with no hard deadline.

**Related:** US-014, NFR-010, NFR-011

### PLAN-EPIC-006 · approved · source: plan:EPIC-006

Setup and user documentation. Basic documentation so the app can be set up and used.

- Hosting, stack and data store are left to engineering defaults.
- Examples must use placeholders for any credentials.
- No sprint plan was provided, so no sprint entries are recorded.

**Related:** US-015, US-016, NFR-014, NFR-008
<!-- sdlc:auto:end narrative -->
