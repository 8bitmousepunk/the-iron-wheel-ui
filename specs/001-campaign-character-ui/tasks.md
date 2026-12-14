---
description: "Implementation tasks for the Campaign Character UI"
---

# Tasks: Campaign Character UI

**Input** — Design documents in `specs/001-campaign-character-ui/`.

**Prerequisites** — [Plan](plan.md), [specification](spec.md), [research](research.md), [data model](data-model.md), [UI and service contract](contracts/campaign-character-ui.md), and [quickstart](quickstart.md).

**Tests** — Use the independent browser checks for each story. US3 includes the targeted Jasmine/Karma checks for SC-003 and the save and refresh cases described in the plan and quickstart.

## Format — `[ID] [P?] [Story] Description`

- `[P]` marks work that can run alongside the listed parallel tasks once their prerequisites are complete.
- `[US1]` through `[US4]` reference the corresponding stories in the specification.

## Path Conventions

`src/app/` is the existing Angular app. Paths are relative to the UI repository root. The quickstart uses the character API in the sibling repository.

## Phase 1 — Setup (Shared Infrastructure)

- [ ] T001 Verify the Node 22 and npm setup for `package.json` and `package-lock.json`. Check that the ignored `src/environments/environment.ts` supplies authorized Firebase test web configuration and the loopback API base described in `specs/001-campaign-character-ui/quickstart.md`. Run the baseline TypeScript check with `tsconfig.app.json`.
- [X] T002 Start the loopback character API and its Firestore emulator, then prepare the empty-roster check and four-sheet fixture in `specs/001-campaign-character-ui/quickstart.md`. Keep the test account and local configuration outside committed files.

## Phase 2 — Foundational (Blocking Prerequisites)

- [X] T003 [P] Align the existing character read signatures with the compact array and full sheet responses in `src/app/characters/characters.service.ts` and `src/app/characters/characters.model.ts`. Preserve the ability to request a full list and propagate read failures to callers. Apply `Roster entry.id`, `Roster entry.name`, `Roster entry.playerName`, `Roster entry.imageUrl`, and `Character sheet.id` as defined in [data-model.md](data-model.md#entities).
- [X] T004 [P] Verify the existing guards on the roster and direct sheet routes and preserve the email/password authentication and session behavior in `src/app/app.routes.ts`, `src/app/auth/auth.guard.ts`, and `src/app/auth/auth.service.ts`. Apply `Campaign participant.session` from [data-model.md](data-model.md#entities) (FR-001).

**Checkpoint** — The existing signed-in routes and service reads are ready for the story work.

## Phase 3 — User Story 1 - Sign in and browse the roster (Priority P1 · MVP)

**Goal** — Let participants sign in and identify the character they want from the roster.

**Independent test** — Sign in with the test account after trying incorrect credentials, refresh the roster, and verify duplicate names, a missing portrait, an empty result, and retry after a failed load.

### Implementation for User Story 1

- [X] T005 [P] [US1] Preserve and verify email/password sign-in, password visibility, rejected-credentials feedback, retry, and successful navigation to the roster in `src/app/login/login.component.ts` and `src/app/login/login.component.html` (FR-001, FR-002).
- [X] T006 [P] [US1] Load compact roster entries in `src/app/main/main.component.ts`. Track request progress, populated or empty success, and failure separately, with a fresh request on retry (FR-003, FR-004).
- [X] T007 [US1] Render the roster and its empty, failure, and retry states in `src/app/main/main.component.html` and style them in `src/app/main/main.component.css`. Use the ID for identity and navigation, show both names, and handle bundled, absolute, absent, and failed portraits without disabling the sheet link. Apply `Roster entry.id`, `Roster entry.name`, `Roster entry.playerName`, and `Roster entry.imageUrl` from [data-model.md](data-model.md#entities) (FR-003, FR-004).
- [ ] T008 [US1] Run the sign-in and roster portions of `specs/001-campaign-character-ui/quickstart.md`, including session restoration, an empty fixture, and recovery after restarting the test API (FR-001–004, SC-002).

**Checkpoint** — Participants can sign in, recover from a failed roster request, and select the intended character.

## Phase 4 — User Story 2 - Open and navigate character sheets (Priority P2)

**Goal** — Load the selected full sheet and let participants switch characters or return to the roster.

**Independent test** — Use a direct sheet link, switch to another character, return to the roster, and verify that an unavailable ID offers a return path.

### Implementation for User Story 2

- [X] T009 [US2] Load the full sheet by route ID and the compact sheet navigation in `src/app/character-sheet/character-sheet.component.ts`. Model pending, ready, and unavailable states, and scope each response to its active sheet visit. Apply `Character sheet.id` from [data-model.md](data-model.md#entities) (FR-005, FR-006).
- [X] T010 [US2] Render the pending and unavailable states, active sheet link, ID-based character switching, and return-to-roster path in `src/app/character-sheet/character-sheet.component.html` and `src/app/character-sheet/character-sheet.component.css` (FR-006).
- [X] T011 [US2] Verify the ready-state view in `src/app/character-sheet/character-sheet.component.html` against FR-005. Cover the full profile, health, resources, merits, armor, advancement, attributes, and skill groups. Show attributes as read-only and keep the name and details usable when a portrait is absent or fails. Apply `Character sheet.imageUrl`, `Character sheet.health`, `Character sheet.maxHealth`, `Character sheet.willpower`, `Character sheet.maxWillpower`, `Character sheet.integrity`, `Character sheet.maxIntegrity`, and `Character sheet.attributes` from [data-model.md](data-model.md) (FR-005).
- [X] T012 [US2] Run the direct-link, character-switching, roster return, and unavailable-sheet checks in `specs/001-campaign-character-ui/quickstart.md`. Verify that the active entry and displayed data track the selected ID (FR-005, FR-006, SC-002).

**Checkpoint** — A participant can open an existing sheet and navigate away from an unavailable one.

## Phase 5 — User Story 3 - Update play state and save or revert changes (Priority P3)

**Goal** — Stage updates for one sheet visit and save or revert them with clear recovery after failures.

**Independent test** — Stage two skills in one group and another sheet value. Verify full Revert, discard on leave, persistence after Save, retry after a failed PATCH, and GET-only recovery after a confirmed save.

### Tests for User Story 3

- [X] T013 [P] [US3] Add targeted draft regression checks in `src/app/character-sheet/character-sheet.service.spec.ts` for cumulative edits in one skill group, preservation of a specialization, and Revert of values and experience (FR-007–010, SC-003).
- [X] T014 [P] [US3] Add targeted HTTP and navigation regression checks in `src/app/character-sheet/character-sheet.component.spec.ts` for failed PATCH with the draft retained, successful PATCH with failed GET and GET-only retry, discard on leave, and late results after switching or reopening the same sheet (FR-009, FR-010, SC-003).

### Implementation for User Story 3

- [X] T015 [US3] Define the draft-derived patch shape in `src/app/characters/characters.model.ts` and use it in `src/app/characters/characters.service.ts`. Support changed scalars and arrays, dotted armor and skill paths, and an empty successful response according to the [UI and service contract](contracts/campaign-character-ui.md#character-service-consumption) (FR-010).
- [X] T016 [US3] Keep a distinct fetched baseline and working draft for each sheet visit in `src/app/character-sheet/character-sheet.service.ts`. Compose staged edits against that draft, derive dirty state and the save payload from its differences, and restore all values on Revert. Use whole changed health and merit arrays and the appropriate dotted update for numeric and specialized skills. Apply `Sheet draft.health`, `Sheet draft.willpower`, `Sheet draft.integrity`, `Sheet draft.armor`, `Sheet draft.beats`, `Sheet draft.experience`, `Sheet draft.merits`, `Sheet draft.skills`, and `Character sheet.skills` from [data-model.md](data-model.md#validation-and-editing) (FR-007–010).
- [X] T017 [P] [US3] Wire health, willpower, integrity, armor, and beats controls to the working draft in `src/app/character-sheet/stats/stats.component.ts` and `src/app/character-sheet/stats-additional/stats-additional.component.ts`. Apply `Character sheet.health`, `Character sheet.maxHealth`, `Character sheet.willpower`, `Character sheet.maxWillpower`, `Character sheet.integrity`, `Character sheet.maxIntegrity`, `Character sheet.armor.melee`, `Character sheet.armor.ranged`, `Character sheet.beats`, and `Character sheet.experience` from [data-model.md](data-model.md#validation-and-editing) (FR-007, FR-008).
- [X] T018 [P] [US3] Wire existing merit and skill rating controls to the draft in `src/app/character-sheet/merits/merits.component.ts`, `src/app/character-sheet/skill-set/skill-set.component.ts`, and `src/app/character-sheet/skill-level/skill-level.component.ts`. Stage the selected rating and its experience change together, keeping other ratings and specialization data intact. Apply `Character sheet.merits`, `Character sheet.skills`, and `Character sheet.experience` from [data-model.md](data-model.md#validation-and-editing) (FR-007, FR-008).
- [X] T019 [US3] Integrate the draft and Revert with the sheet visit in `src/app/character-sheet/character-sheet.component.ts`. Discard unsaved edits when leaving or switching sheets without a prompt, and load the saved record when returning (FR-009).
- [X] T020 [US3] Bind Save to the active visit and a captured patch payload in `src/app/character-sheet/character-sheet.component.ts`. Send one write at a time and refresh the same sheet after confirmation. Preserve the failed-write draft, offer GET-only retry after a failed refresh, and ignore late outcomes from a previous visit (FR-010).
- [X] T021 [US3] Bind the sheet controls and display Save, Revert, save progress, failed-write recovery, and refresh-only retry in `src/app/character-sheet/character-sheet.component.html` and `src/app/character-sheet/character-sheet.component.css` (FR-007, FR-009, FR-010).
- [X] T022 [US3] Run the targeted regression checks in `src/app/character-sheet/character-sheet.service.spec.ts` and `src/app/character-sheet/character-sheet.component.spec.ts` and the draft and save walkthrough in `specs/001-campaign-character-ui/quickstart.md` (SC-003).

**Checkpoint** — Participants can save or revert changes to the correct character and recover from write or read failures.

## Phase 6 — User Story 4 - Choose a display theme (Priority P3)

**Goal** — Provide the existing light and dark theme choices on the roster and character sheet, and remember the selection in the current browser.

**Independent test** — Open the roster in a fresh browser profile, check the light default, change the theme, navigate to a sheet, and reload.

### Implementation for User Story 4

- [X] T023 [P] [US4] Verify the existing theme default, toggling, and browser persistence in `src/app/theme/theme.service.ts`. Apply `Theme preference.theme` from [data-model.md](data-model.md#entities) (FR-011).
- [X] T024 [US4] Verify the existing toggle in `src/app/theme-button/theme-button.component.ts` and `src/app/theme-button/theme-button.component.html` from both `src/app/main/main.component.html` and `src/app/character-sheet/character-sheet.component.html`. Run the theme checks in `specs/001-campaign-character-ui/quickstart.md` (FR-011, SC-004).

**Checkpoint** — Both views offer the theme switch and preserve the selected theme across navigation and reload.

## Phase 7 — Polish & Cross-Cutting Concerns

- [X] T025 Run the existing Angular test and build commands in `package.json` with the local test configuration described in `specs/001-campaign-character-ui/quickstart.md`.
- [ ] T026 Run the integrated campaign walkthrough in `specs/001-campaign-character-ui/quickstart.md` and report the results against the measurable outcomes defined in `specs/001-campaign-character-ui/spec.md` (SC-001–004).

## Dependencies & Execution Order

| Work | Prerequisites |
| --- | --- |
| T001–T002 | Setup, then fixture preparation |
| T003 and T004 | T002 |
| T005 and T006 | T003 and T004 |
| T007, then T008 | T005 and T006 for US1 completion. T007 itself depends on T006. |
| T009–T012 | T003 and T004. Use the existing direct sheet route to validate US2 independently of the US1 roster changes. |
| T013 and T014 | T012 |
| T015, then T016 | T013 and T014 |
| T017 and T018 | T016 |
| T019–T022 | T017 and T018, then integration, save, controls, and checks in that order |
| T023 | T003 and T004 |
| T024 | T023 and the integrated roster and sheet views from T008 and T022 |
| T025–T026 | Completion of all four stories |

```mermaid
flowchart LR
    Setup --> Foundation
    Foundation --> US1["US1: Sign-in and roster"]
    Foundation --> US2["US2: View and navigate sheets"]
    US2 --> US3["US3: Edit, save, and revert"]
    Foundation --> Theme["US4: Verify theme service"]
    Theme --> US4["US4: Verify both views"]
    US1 --> US4
    US3 --> US4
    US4 --> Validation
```

### Parallel Examples

| Story | Work that can overlap |
| --- | --- |
| US1 | T005 sign-in work and T006 roster request state use separate files. |
| US2 | T009 sheet loading can run alongside T005 and T006 once the foundation is ready. The sheet template tasks follow T009. |
| US3 | T013 and T014 use separate test files. After T016, T017 and T018 can proceed on separate groups of controls. |
| US4 | T023 can run alongside roster or sheet work. T024 uses the integrated views. |

## Implementation Strategy

### MVP First (User Story 1 Only)

Complete setup, the shared read and access prerequisites, and US1. Verify sign-in and the roster against the local API, including empty, populated, and failed responses.

### Incremental Delivery

Add US2 for direct sheet access and navigation, then US3 for editing and save recovery. Complete both-view theme verification and run the integrated quickstart. Use each story's checkpoint before combining the results.

### Parallel Team Strategy

Use the parallel examples after the relevant prerequisites are complete. Coordinate changes to the sheet container and templates in US2 and US3 to avoid overlapping edits.

## Notes

Use the listed acceptance checks to mark story tasks complete. The current UI structure and existing character contract define the implementation scope.
