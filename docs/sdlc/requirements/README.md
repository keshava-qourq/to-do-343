# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-STACK · approved · source: requirements:technology-stack

The product owner approved the stack: FastAPI backend, React frontend and PostgreSQL database. The design must use exactly these and not substitute them.

- Backend: FastAPI 0.115. The backend does a small set of things: sign up, log in, and create, edit, complete and delete a user's own tasks. It checks that every request touches only the signed-in user's tasks. Hundreds of users is within its capacity.
- Frontend: React 19. Single-screen task list for desktop and mobile browsers. Filtering and sorting update without page reloads. No assumption named a different front end, so the platform default was kept.
- Database: PostgreSQL 16. Tasks are simple structured records (title, notes, due date, done status) owned by one user. A relational model supports filtering by status and sorting by due date, and keeps each user's tasks separate.
- Approved by: product owner.
- Constraint: design against exactly these; do not substitute.

**Related:** REQ-SERVICES, NFR-012

### REQ-SERVICES · approved · source: requirements:technology-stack

The app is hosted on Google Cloud. The project already runs there, and no paid external services were requested.

- Cloud: Google Cloud.
- Hosts the web app, the API and a managed PostgreSQL database, with HTTPS built in.
- Rationale given: the project already runs on Google Cloud; no paid external services were asked for.
- Stated fit: enough for hundreds of users and within the $500 budget.

**Related:** REQ-STACK, NFR-001, NFR-012

### REQ-SCOPE · approved · source: requirements:scope

Lightweight delivery of a responsive personal task app. Native mobile and offline field use are out of scope.

Delivery scope: lightweight. Requirements version: 1. Status: approved.

In scope:
- Email and password sign-up and login
- Private personal task list per user; each user sees only their own tasks
- Task creation with title, notes and due date; notes and due date are optional
- Task editing
- Mark task done / not done
- Task deletion
- Filter tasks by status
- Sort tasks by due date
- Task list home screen
- Responsive layout for desktop and mobile browsers
- Passwords stored hashed and traffic over HTTPS
- No sharing or assigning of tasks between users
- Basic setup and user documentation

Out of scope (do not design or build):
- Native mobile app and offline field use

Question for the human to confirm (Energy & Utilities): the domain skill asks whether the system is customer-facing or operational. The input treats this as a general-purpose app, not an operational one.

**Related:** REQ-FR-001, REQ-FR-002, REQ-FR-003, REQ-FR-004, REQ-FR-005, NFR-007

### REQ-FR-001 · approved · source: requirements:functional:Sign-in & accounts

Users sign up, log in and log out with email and password. Sessions expire after inactivity.

- Sign up with email: a new person creates an account with an email and password. Sign-up is refused with a clear message if the email is already registered, the email format is wrong or the password is empty.
- Log in and log out: a registered user logs in with email and password and lands on their task list. Wrong details give a generic error. Logging out ends the session. Opening the task list while signed out goes to the login page.
- Session expiry: after too long inactive, the user must log in again before seeing any tasks.

**Related:** NFR-002, NFR-003, NFR-004, NFR-005, NFR-013

### REQ-FR-002 · approved · source: requirements:functional:My task list

After login the user sees a private task list that can be filtered by status and sorted by due date.

- Task list home screen: shows each task's title, due date and done status, plus a way to add a new task. When there are no tasks, a message invites the user to create the first one.
- Private personal lists: each user sees only the tasks they created. Other users' tasks cannot be viewed, changed, completed or deleted. There is no option to share a list or assign tasks.
- Filter by status: show all tasks, only not-done tasks or only done tasks.
- Sort by due date: earliest first or latest first. Tasks without a due date are grouped at the end. Any filter stays applied.

**Related:** NFR-006, NFR-007

### REQ-FR-003 · approved · source: requirements:functional:Managing tasks

Users create, edit, complete and delete their own tasks. The creation form carries a notice against entering sensitive information.

- Create a task: required title; optional notes and due date. An empty title is not saved and the user is asked for a title. New tasks start as not done.
- Edit a task: change title, notes or due date, or clear the due date. Clearing the title is rejected and the old title is kept.
- Mark done or not done: mark done and undo. Done tasks look different in the list. Status is kept after reload.
- Delete a task: after confirmation. Cancelling leaves the task unchanged. A deleted task does not come back.
- Sensitive information notice: a short notice on the creation form advises users not to enter sensitive operational, grid or customer consumption information.
- Compliance trace (for a human to confirm, not legal advice): consumption-data privacy / critical-infrastructure security rules (e.g. NERC CIP, NIS2): data-handling guidance notice. See NFR-009.

**Related:** NFR-008, NFR-013

### REQ-FR-004 · approved · source: requirements:functional:Layout & devices

Every screen adapts to desktop and mobile browsers.

- Desktop and mobile layout: every screen adapts, fits the screen width and has controls large enough to tap on a phone.
- Native mobile app and offline field use remain out of scope (see REQ-SCOPE).

**Related:** NFR-010, NFR-011

### REQ-FR-005 · approved · source: requirements:functional:Guides

A basic setup guide and a short user guide are delivered with the app.

- Setup guide: lets an administrator or engineer install, configure and run the app. Placeholders are used for any passwords or secrets.
- User guide: explains sign-up, login, creating, editing, completing and deleting tasks, filtering and sorting, and that lists are private. It advises against entering sensitive operational information.

**Related:** NFR-008, NFR-014

### NFR-001 · approved · source: requirements:NFR-001

[security] All pages and API calls must be served over HTTPS in any browser.

- Every page and every API call is served over HTTPS, whatever browser is used.
- Compliance trace (to confirm): Critical-infrastructure security rules (NERC CIP / NIS2) and IEC 62443: protection of data in transit, if those regimes apply (see NFR-009).

**Related:** REQ-SERVICES

### NFR-002 · approved · source: requirements:NFR-002

[security] Passwords are stored only hashed, never in plain text.

- Someone inspecting the data store must not be able to read passwords.
- Compliance trace (to confirm): Critical-infrastructure security rules (NERC CIP / NIS2): credential protection, if those regimes apply (see NFR-009).

**Related:** REQ-FR-001

### NFR-003 · approved · source: requirements:NFR-003

[security] Sessions expire after a configured period of inactivity, and logout ends the session immediately.

- After expiry the user must log in again before any task data is shown.
- Logging out ends the session straight away.
- Compliance trace (to confirm): NERC CIP / NIS2: hardened access, if applicable (see NFR-009).

**Related:** REQ-FR-001

### NFR-004 · approved · source: requirements:NFR-004

[security] Task data is never shown or returned to someone who is not signed in.

- Opening the task list address directly while signed out sends the person to the login page with no task data.
- Compliance trace (to confirm): NERC CIP / NIS2: access control, if applicable (see NFR-009).

**Related:** REQ-FR-001, REQ-FR-002

### NFR-005 · approved · source: requirements:NFR-005

[security] A failed login shows a generic message that does not reveal whether the email or the password was wrong.

- The message must not disclose which detail was incorrect.

**Related:** REQ-FR-001

### NFR-006 · approved · source: requirements:NFR-006

[privacy] Every view, edit, complete or delete request is checked against the signed-in user.

- A request for another user's task, even with its known address or identifier, must be refused and leave that task unchanged.
- Compliance trace (to confirm): data-protection law for consumption data / NERC CIP access control: per-user data segregation, if applicable (see NFR-009).

**Related:** REQ-FR-002

### NFR-007 · approved · source: requirements:NFR-007

[privacy] Task lists are personal. The app offers no way to share a task or list or assign a task to another user.

- No share or assign option anywhere in the app.

**Related:** REQ-FR-002, REQ-SCOPE

### NFR-008 · approved · source: requirements:NFR-008

[privacy] The task creation form and the user guide must carry a notice advising against entering sensitive operational, grid or customer consumption information.

- Applies to both the task creation form and the user guide.
- Compliance trace (to confirm): grid topology/asset data and customer consumption data are listed as sensitive in the domain skill; this notice is the mitigation chosen. A human should confirm it is sufficient.

**Related:** REQ-FR-003, REQ-FR-005, NFR-009

### NFR-009 · approved · source: requirements:NFR-009

[compliance, accepted risk] Energy-sector regulations are assumed not to apply, because the app is general purpose and holds no operational, grid or customer consumption data.

- Regulations assumed not to apply: NERC CIP, NIS2, IEC 62443 and consumption-data privacy.
- Status: accepted risk for now.
- To confirm: the organisation's compliance or security team should confirm this assumption, because staff may still enter sensitive information.
- Questions for the human:
  - Does any user plan to store grid, SCADA, asset or customer consumption data in tasks?
  - Is the hosting environment ever in scope for critical-infrastructure security controls?
  - Are energy-regulator reporting duties relevant? None are specified in the input.
- This is traceability for a human to confirm, not legal advice.

**Related:** NFR-008, NFR-001, NFR-002, NFR-003, NFR-004, NFR-006

### NFR-010 · approved · source: requirements:NFR-010

[compatibility] All functions work in current desktop and mobile browsers, with no horizontal scrolling on desktop and content fitting the width on narrow mobile screens.

- Functions covered: sign-up, login and task management.
- Desktop: no horizontal scrolling.
- Mobile: narrow screens, content fits the screen width.

**Related:** REQ-FR-004

### NFR-011 · approved · source: requirements:NFR-011

[usability] On a narrow mobile screen, controls must be large enough to tap comfortably.

- Applies to all controls on narrow mobile screens.

**Related:** REQ-FR-004

### NFR-012 · approved · source: requirements:NFR-012

[scalability] The app serves a small to moderate user base of hundreds of users.

- Target: hundreds of users.
- No larger scale is planned for this version.
- Domain skill mentions high-volume time-series data and high availability as typical energy NFRs. The input sets no such targets, which a human may want to confirm.

**Related:** REQ-STACK, REQ-SERVICES

### NFR-013 · approved · source: requirements:NFR-013

[usability] Sign-up and task forms show a clear message when input is refused.

- Examples: invalid email, empty password, email already registered, empty task title.

**Related:** REQ-FR-001, REQ-FR-003

### NFR-014 · approved · source: requirements:NFR-014

[maintainability] The setup guide must allow a clean environment to run the app and let a user sign up and log in. Any secret shown is an angle-bracket placeholder.

- Any password, secret or connection string in the guide must be an angle-bracket placeholder, never a real-looking value (for example <database-password>).

**Related:** REQ-FR-005
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-18

**Capabilities in scope:** Email and password sign-up and login, Private personal task list per user, Task creation with title, notes and due date, Task editing, Mark task done / not done, Task deletion, Filter tasks by status, Sort tasks by due date, Task list home screen, Responsive layout for desktop and mobile browsers, Basic setup and user documentation, Email and password sign-up and login, Each user sees only their own tasks, Passwords stored hashed and traffic over HTTPS, Notes and due date are optional on a task, No sharing or assigning tasks between users

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | FastAPI | The backend does a small set of things: sign up, log in, and create, edit, complete and delete a user's own tasks. FastAPI covers this with little code. It also checks that every request only touches the signed-in user's tasks, which is your core privacy rule. Hundreds of users is well within its capacity. |
| cloud | Google Cloud | The project already runs on Google Cloud and you asked for no paid external services. It can host the web app, the API and a managed PostgreSQL database with HTTPS built in. That is enough for hundreds of users and fits the $500 budget. |
| database | PostgreSQL | Tasks are simple structured records (title, notes, due date, done status) that belong to one user. A relational database fits this and makes the two features you asked for, filtering by status and sorting by due date, straightforward. It also keeps each user's tasks separate and reliable. |
| frontend | React | Your app is a single-screen task list that must work on both desktop and mobile browsers. React handles that well: filtering by status and sorting by due date update instantly without page reloads. No assumption named a different front end, so I kept the platform default. |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Account sign-up, login and session security

Users create an account and sign in with email and password so each person has a private task list. Assumption: email and password is the only sign-in method in this version; no SSO or corporate directory integration. Stack, hosting and data store are left to engineering defaults.

### US-001: Sign up with email and password

**Priority:** critical

> As a new user, I want to create an account with my email address and a password, so that I have my own private task list.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am not signed in and am on the sign-up page | I submit a valid email address that is not already registered and a valid password | my account is created and I am taken to my (empty) task list |
| AC-002 | an account already exists for an email address | I try to sign up with that same email | sign-up is refused with a clear message and no second account is created |
| AC-003 | I am on the sign-up page | I submit an invalid email format or an empty password | the form shows a clear validation message and no account is created |

### US-002: Log in and log out

**Priority:** critical

> As a registered user, I want to log in with my email and password and log out when I am done, so that only I can access my tasks.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have a registered account | I log in with the correct email and password | I am taken to my task list |
| AC-005 | I am on the login page | I enter an incorrect email or password | login is refused with a generic error that does not reveal which of the two was wrong |
| AC-006 | I am logged in | I choose to log out | my session ends and trying to open the task list afterwards sends me to the login page |
| AC-007 | I am not logged in | I try to open the task list address directly | I am redirected to the login page and no task data is shown |

### US-003: Session expiry and credential protection

**Priority:** high

> As a user, I want my session to expire and my password to be stored safely, so that my tasks stay protected if I leave a device or the data store is exposed.

| ID | Given | When | Then |
|---|---|---|---|
| AC-008 | I am logged in and have been inactive beyond the configured session lifetime | I try to use the app | I am asked to log in again before seeing any task data |
| AC-009 | an administrator inspects the data store | they look at stored account records | passwords are stored only in hashed form and never in plain text |
| AC-010 | I access the app from any browser | I load any page or call the API | traffic is served over HTTPS |

## EPIC-002: Private personal task list

Each user sees and manages only their own tasks. Lists are never shared and tasks cannot be assigned to other users. Assumption: the app is general purpose and holds no operational, grid or customer consumption data; users are advised not to enter sensitive operational information in tasks. Energy-sector regulations (NERC CIP, NIS2, IEC 62443, consumption-data privacy) are assumed not to apply; this should be confirmed with the organisation's compliance or security team because staff may still enter sensitive information.

### US-004: See only my own tasks

**Priority:** critical

> As a logged-in user, I want my task list to contain only tasks I created, so that my tasks remain private.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | two users each have tasks | user A views their task list | only user A's tasks are shown and none of user B's |
| AC-012 | I am logged in as user A and know the address or identifier of one of user B's tasks | I try to view, edit, complete or delete it | the request is refused and user B's task is unchanged |

### US-005: No sharing or assignment

**Priority:** medium

> As a user, I want my list to stay personal, with no option to share it or assign tasks to others, so that the app stays simple and private.

| ID | Given | When | Then |
|---|---|---|---|
| AC-013 | I am viewing or editing a task | I look at the available actions | there is no option to share the task or list, or assign it to another user |

### US-006: Guidance on sensitive information

**Priority:** low

> As a organisation administrator, I want users to be advised not to enter sensitive operational information in tasks, so that the general-purpose app is not used for data it was not designed to hold.

| ID | Given | When | Then |
|---|---|---|---|
| AC-014 | I am on the task creation form or the user documentation | I read the guidance | a short notice advises against entering sensitive operational, grid or customer consumption information |

## EPIC-003: Task management

Users create, edit, complete and delete their own tasks. A task has a title (required), optional notes, an optional due date and a done/not-done status. Assumption: these four fields are the full task model in this version.

### US-007: Create a task

**Priority:** critical

> As a logged-in user, I want to create a task with a title and optionally notes and a due date, so that I can record things I need to do.

| ID | Given | When | Then |
|---|---|---|---|
| AC-015 | I am logged in | I submit a new task with only a title | the task is saved as not done with no notes and no due date and appears in my list |
| AC-016 | I am logged in | I submit a new task with a title, notes and a due date | all three values are saved and shown on the task |
| AC-017 | I am creating a task | I submit it with an empty title | it is not saved and a validation message asks for a title |

### US-008: Edit a task

**Priority:** high

> As a logged-in user, I want to change a task's title, notes or due date, so that my tasks stay accurate.

| ID | Given | When | Then |
|---|---|---|---|
| AC-018 | I have an existing task | I change its title, notes or due date and save | the updated values are shown in my list and persist after reload |
| AC-019 | I have an existing task with a due date | I clear the due date and save | the task is saved with no due date |
| AC-020 | I am editing a task | I clear the title and save | the change is rejected with a validation message and the previous title is kept |

### US-009: Mark a task done or not done

**Priority:** critical

> As a logged-in user, I want to mark a task as done and to undo that, so that I can track my progress.

| ID | Given | When | Then |
|---|---|---|---|
| AC-021 | I have a not-done task | I mark it done | its status changes to done, is visibly distinguished in the list and persists after reload |
| AC-022 | I have a done task | I mark it not done | its status returns to not done |

### US-010: Delete a task

**Priority:** high

> As a logged-in user, I want to delete a task I no longer need, so that my list is not cluttered.

| ID | Given | When | Then |
|---|---|---|---|
| AC-023 | I have an existing task | I choose delete and confirm | the task is permanently removed from my list and does not return after reload |
| AC-024 | I have chosen delete on a task | I cancel at the confirmation | the task remains unchanged |

## EPIC-004: Task list home screen, filter and sort

The task list is the home screen after login. Users can filter by status and sort by due date. Reminder emails and push notifications are not included in this version.

### US-011: Task list home screen

**Priority:** high

> As a logged-in user, I want to land on my task list after logging in, so that I can see and act on my tasks straight away.

| ID | Given | When | Then |
|---|---|---|---|
| AC-025 | I have tasks | I log in | my task list is shown showing each task's title, due date (if any) and done/not-done status, with a way to add a new task |
| AC-026 | I have no tasks | I open the task list | an empty-state message invites me to create my first task |

### US-012: Filter tasks by status

**Priority:** high

> As a logged-in user, I want to show all, only not-done, or only done tasks, so that I can focus on what matters.

| ID | Given | When | Then |
|---|---|---|---|
| AC-027 | my list has both done and not-done tasks | I filter by not done | only not-done tasks are shown |
| AC-028 | my list has both done and not-done tasks | I filter by done | only done tasks are shown |
| AC-029 | a filter is applied | I select all | every one of my tasks is shown |

### US-013: Sort tasks by due date

**Priority:** high

> As a logged-in user, I want to sort my tasks by due date, so that I can see what is due soonest.

| ID | Given | When | Then |
|---|---|---|---|
| AC-030 | my tasks have different due dates | I sort by due date ascending | tasks are ordered earliest to latest |
| AC-031 | some tasks have no due date | I sort by due date | tasks without a due date are grouped together at the end of the list |
| AC-032 | I choose descending order | the list re-renders | tasks are ordered latest to earliest, with tasks without a due date still grouped at the end |
| AC-033 | a status filter is applied | I change the sort | the filter remains applied and the sort is applied within the filtered results |

## EPIC-005: Responsive web layout

The app is a responsive web app for desktop and mobile browsers. Native mobile apps and offline field use are out of scope; a responsive web app is the closest equivalent. Assumed scale is hundreds of users with no hard deadline.

### US-014: Use the app on desktop and mobile browsers

**Priority:** high

> As a user, I want every screen to adapt to my device, so that I can manage tasks from a computer or a phone.

| ID | Given | When | Then |
|---|---|---|---|
| AC-034 | I open the app in a current desktop browser | I sign up, log in and manage tasks | all functions are usable without horizontal scrolling |
| AC-035 | I open the app in a current mobile browser on a narrow screen | I sign up, log in and manage tasks | all functions are usable, content fits the screen width and controls are large enough to tap |

## EPIC-006: Setup and user documentation

Basic documentation so the app can be set up and used. Hosting, stack and data store are left to engineering defaults. Examples must use placeholders for any credentials.

### US-015: Setup guide

**Priority:** medium

> As a administrator or engineer, I want a basic setup guide, so that I can install, configure and run the app.

| ID | Given | When | Then |
|---|---|---|---|
| AC-036 | I have a clean environment and the guide | I follow the steps | the app runs and I can sign up and log in |
| AC-037 | the guide mentions any password, secret or connection string | I read it | it shows an angle-bracket placeholder rather than a real-looking value |

### US-016: User guide

**Priority:** medium

> As a new user, I want a short guide to signing up and managing tasks, so that I can start using the app without help.

| ID | Given | When | Then |
|---|---|---|---|
| AC-038 | I am a new user | I read the user guide | it explains sign-up, login, creating, editing, completing and deleting tasks, filtering and sorting, and that lists are private and not shareable |
| AC-039 | I read the user guide | I reach the privacy section | it advises not to enter sensitive operational information in tasks |
<!-- sdlc:auto:end epics -->
