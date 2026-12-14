# Implementation Plan: Campaign Character UI

**Branch** — `master` | **Date** — 2026-12-14 | **Spec** — [Campaign Character UI](spec.md)

**Input** — `specs/001-campaign-character-ui/spec.md`

**Status** — Phase 1 design complete

## Summary

Keep the existing Angular sign-in, roster, sheet, and theme flows. Give the roster explicit empty and load-failure states. Keep sheet loading, draft changes, saving, and refreshing scoped to the selected character. Send only changed data to the existing character service and distinguish a failed write from a confirmed write followed by a failed refresh.

## Technical Context

**Language/Version** — TypeScript 5.7.x with Angular 19.2.x and npm. Node 22.24.0 is installed in this workspace.

**Primary Dependencies** — Angular Router, Forms, and HttpClient, RxJS 7.8.x, and AngularFire 19.1.x for Firebase Auth.

**Storage** — The character service owns persisted sheets. Firebase Auth manages the existing browser session, the current theme uses browser local storage, and the sheet holds a working draft in memory.

**Testing** — The existing Angular CLI test target uses Jasmine and Karma. Add targeted checks for the multi-skill staging, revert, and save-versus-refresh regressions documented in the requirements checklist. Use the existing backend quickstart for the loopback API and Firestore emulator, plus authorized Firebase test sign-in, for browser validation.

**Target Platform** — Browser app using the existing Angular build and Firebase Hosting configuration.

**Project Type** — Single-page web application with a separately maintained character service.

**Performance Goals** — Use the existing user walkthrough target in SC-001. Request compact summaries for roster navigation and the full sheet when selected.

**Constraints** — Preserve the current UI routes and email/password sign-in boundary. Follow the character contract for empty lists, optional portraits, dotted updates, and empty successful save responses. The ignored UI environment module must be supplied locally for compilation and browser validation.

**Scale/Scope** — One existing campaign roster, with no pagination in the backend contract. The scope covers sign-in, roster, existing character sheets, drafts, and theme preference as defined in the spec.

**Leaving an edited sheet** — Discard unsaved edits without prompting when the participant leaves. Returning loads the saved values.

## Constitution Check

The UI constitution is an unfilled template and defines no project-specific gates. The post-design review checked the routes, ownership of saved and draft data, supported edit fields, and save recovery against the specification and the existing REST contract. The design uses the current app structure and backend interface.

## Project Structure

### Documentation (this feature)

```text
specs/001-campaign-character-ui/
├── spec.md
├── checklists/requirements.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── campaign-character-ui.md
└── quickstart.md
```

### Source Code (repository root)

```text
src/app/
├── app.config.ts
├── app.routes.ts
├── api/
├── auth/
├── characters/
├── character-sheet/
├── login/
├── main/
├── theme/
└── theme-button/
public/images/
```

Use the existing route components, character service, sheet controls, and theme service. The sibling API repository remains the source of the character contract.

## Implementation Outline

| Area | Existing entry points | Planned change | Requirements |
| --- | --- | --- | --- |
| Access | `app.routes.ts`, `auth/`, `login/` | Preserve sign-in, validation feedback, session restoration, and roster landing. | FR-001–002 |
| Roster and sheet navigation | `main/`, `characters/`, `character-sheet/` | Represent successful empty results separately from load failures. Preserve identifier-based links and usable entries with missing portraits. Load the selected sheet and provide a return path when it is unavailable. | FR-003–006 |
| Sheet editing | `character-sheet/`, `characters/` | Keep a per-visit baseline and draft. Derive the save payload from the draft, restore the baseline on Revert, and discard unsaved values on navigation. | FR-007–010 |
| Save and refresh | `character-sheet/`, `characters/`, `api/` | Make one PATCH attempt at a time for the current visit, then GET the sheet after confirmation. Keep failed drafts available and retry only the GET after a confirmed write. | FR-010 |
| Theme | `theme/`, `theme-button/` | Continue applying and remembering the selected light or dark theme. | FR-011 |

The [research notes](research.md) record source-backed decisions. The [data model](data-model.md) and [UI and service contract](contracts/campaign-character-ui.md) define the state and interface behavior. The [quickstart](quickstart.md) maps browser validation to the existing spec and test setup.
