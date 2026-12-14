# Feature Specification: Campaign Character UI

**Feature Branch** — `master`

**Created** — 2026-12-14

**Status** — Draft

**Input** — Document the existing tabletop campaign UI for browsing the character roster and opening character sheets, using the campaign character-sheet contract as a reference for shared data and save behavior.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in and browse the roster (Priority: P1)

As a campaign participant, I want to sign in and see the campaign's characters and their players so I can find the sheet I need during a session.

**Why this priority** — The roster is the main entry point and lets participants identify a character before opening a sheet.

**Independent Test** — Sign in with an existing campaign account and compare the roster with a fixture containing several characters, including two with the same player name and one without a portrait.

**Acceptance Scenarios**

1. **Given** a visitor is signed out, **when** they open the roster or directly visit a character sheet, **then** the app presents sign-in before showing campaign data.
2. **Given** an existing campaign account, **when** the participant signs in with the correct email and password, **then** the roster opens, and refreshing it in the same browser keeps the participant signed in while the session is valid.
3. **Given** incorrect credentials, **when** the visitor submits them, **then** the app shows a sign-in error and allows another attempt. The visitor can reveal or mask the password without changing what they entered.
4. **Given** a populated roster, **when** it loads, **then** every character has a selectable entry showing the character and player names and a portrait when available. Entries with duplicate names still open their respective sheets.
5. **Given** the roster request has finished, **when** the result is empty, **then** the app says there are no characters. If the roster could not be loaded, it shows a failure and the participant can retry.

---

### User Story 2 - Open and navigate character sheets (Priority: P2)

As a signed-in participant, I want to open the full sheet for a character and switch between sheets so I can look up details during play.

**Why this priority** — The roster identifies characters. The full sheet provides the ratings and play state that participants use in a session.

**Independent Test** — Sign in, open a sheet from the roster, switch to a different sheet from its navigation, and return to the roster.

**Acceptance Scenarios**

1. **Given** a signed-in participant and an existing sheet, **when** they select its roster entry or follow its direct link, **then** the app indicates loading while the sheet is pending and displays the selected character's profile, current play state, attributes, skills, and merits when it arrives.
2. **Given** an open sheet, **when** the participant selects another character from the sheet navigation, **then** that character's sheet opens and its navigation entry is marked as selected. The participant can also return to the roster from the sheet.
3. **Given** a sheet link that cannot be opened, **when** loading fails, **then** the app shows that the sheet is unavailable and offers a way back to the roster.

---

### User Story 3 - Update play state and save or revert changes (Priority: P3)

As a participant editing a campaign sheet, I want to adjust play values and choose whether to save or revert them so the shared sheet reflects the session.

**Why this priority** — Session updates are useful once participants can reliably find and read the correct sheet.

**Independent Test** — Open a test sheet, change two editable values, revert them, then make and save a different change. Reopen the sheet and compare it with the original fixture.

**Acceptance Scenarios**

1. **Given** a loaded sheet, **when** the participant changes health, willpower, integrity, armor, beats, an existing merit rating, or a skill rating, **then** the visible value changes and save and revert actions are available before the shared sheet changes.
2. **Given** five beats, **when** the participant converts them, **then** the draft shows zero beats and one additional experience. Raising integrity or a skill rating spends two experience, and raising an existing merit rating spends one. An increase requiring more than the available experience leaves the rating and balance as they were.
3. **Given** unsaved changes, **when** the participant reverts them, **then** the sheet returns to the last loaded values, including any changed experience balance and merit ratings.
4. **Given** changes to multiple values, including two skills in the same group, **when** the participant saves, **then** the app shows progress and reloads the sheet after success. Reopening it shows both skill changes and the other saved changes. Untouched values, including any existing skill specializations, are preserved.
5. **Given** a save that fails, **when** the failure is reported, **then** the app shows an error and keeps the draft available for retry or revert.
6. **Given** a sheet with unsaved edits, **when** the participant leaves the sheet and then returns, **then** the sheet opens without a confirmation prompt and shows the saved values.

---

### User Story 4 - Choose a display theme (Priority: P3)

As a participant using the app during a session, I want to switch between light and dark themes so I can read the roster and sheets in my preferred theme.

**Why this priority** — Theme preference supports reading during play. The roster and sheet journeys work with either theme.

**Independent Test** — Switch themes on the roster, open a sheet, refresh, and switch back.

**Acceptance Scenarios**

1. **Given** a browser with no stored preference, **when** a participant opens the roster, **then** it uses the light theme.
2. **Given** the roster or a sheet is open, **when** the participant changes the theme, **then** the new theme is applied and persists when they navigate or reload in the same browser.

### Edge Cases

- A missing or unavailable portrait leaves the character and player names visible and the roster entry usable.
- Character and player names can repeat. Sheet links consistently resolve to the selected record.
- A failed or unavailable sheet lookup has a visible failure state distinct from loading.
- A sheet with zero active willpower or integrity still shows its current value and capacity. Armor cannot be reduced below zero through the sheet controls.
- A save followed by an unsuccessful reload is shown as a sheet refresh problem. The participant can reload the saved sheet without resubmitting its edits.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — The app MUST require sign-in before showing the roster or a directly opened character sheet. It MUST support sign-in with an existing email and password, land on the roster after success, and restore a valid session after refresh.
- **FR-002** — The sign-in form MUST allow password visibility to be toggled and MUST show a visible error after rejected credentials while allowing another attempt.
- **FR-003** — The roster MUST show every returned character with their character name, player name, and portrait when available. Each entry MUST open its corresponding sheet even when names repeat or the portrait is unavailable.
- **FR-004** — The roster MUST distinguish an empty result from a load failure and allow the participant to retry a failed load.
- **FR-005** — The sheet MUST show the selected character's name, portrait when available, age, virtue, vice, concept, health, willpower, integrity, merits, size, speed, defense, initiative, melee and ranged armor, beats, experience, and mental, physical, and social attributes and skills. Health, willpower, and integrity MUST show their current state and capacity.
- **FR-006** — The sheet view MUST show loading while the selected sheet is pending, show an unavailable message if it fails to open, and provide navigation back to the roster. From a loaded sheet the participant MUST be able to select another sheet and see which one is active.
- **FR-007** — The sheet MUST stage changes to health, willpower, integrity, armor, beats, existing merit ratings, and skill ratings until the participant saves. Health boxes MUST represent healthy, bashing, lethal, and aggravated states. Willpower and integrity MUST stay within their displayed capacities, and armor MUST stay at or above zero.
- **FR-008** — The sheet MUST allow converting five beats into one experience. It MUST charge two experience for each integrity or skill rating increase and one for each existing merit rating increase. It MUST prevent increases that exceed the available experience.
- **FR-009** — The participant MUST be able to revert all staged changes and see the last loaded sheet values restored. Leaving a sheet MUST discard its unsaved edits without a confirmation prompt.
- **FR-010** — Saving MUST show progress, persist all staged changes for the selected character, preserve untouched sheet data, and reload the saved sheet after confirmation. The app MUST keep the draft available on failure and MUST allow reloading without resubmission when the save is confirmed and the reload fails.
- **FR-011** — The roster and sheet views MUST offer light and dark themes. The app MUST default to light when the browser has no preference and remember the participant's selection across navigation and reloads in that browser.

### Key Entities

- **Campaign participant** — Someone with an existing sign-in account. A player name shown on a roster entry is a campaign label.
- **Character roster entry** — A summary of a single character sheet containing a unique sheet identifier, the character and player names, and an optional portrait.
- **Character sheet** — The full profile and play state for one character, including traits, ratings, optional skill specializations, health and resource tracks, armor, and advancement counters.
- **Sheet draft** — The changes made since the sheet was loaded or last saved, including any related changes to experience. The participant can save or revert the draft.
- **Theme preference** — The light or dark choice remembered for the current browser.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — In a walkthrough with at least five representative campaign participants and a four-character test roster, at least 80% of participants can sign in, find a named character, and open its sheet within 60 seconds on their first attempt without assistance.
- **SC-002** — In acceptance checks using duplicate names, an omitted portrait, an empty roster, and an unavailable sheet, every selectable roster entry opens the correct sheet and every unavailable or empty view shows the appropriate state.
- **SC-003** — In acceptance checks covering a multi-field save, two skill updates in the same group, a revert, and a rejected save, 100% of tested updates match the expected saved or draft values when the sheet is inspected or reopened.
- **SC-004** — In a browser walkthrough, both theme choices persist across navigation from the roster to a sheet and a subsequent reload.

## Assumptions

- The UI serves one campaign roster and uses the existing campaign sign-in accounts. The sign-in requirement applies to the UI. The model uses a player's display name independently of their account.
- The existing campaign character service is the source for roster summaries and full sheets and stores edits to existing sheets. The roster consumes the complete set of summaries, with display order unspecified. [Character Sheets REST Contract](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/contracts/characters-rest.md)
- Scope is limited to signing in, browsing the roster, viewing and updating existing sheets, and choosing a display theme. The existing sheet terminology and editable play-state controls define the campaign rules covered here.
- The acceptance scenarios describe expected behavior. The requirements checklist records differences observed in the current source and distinguishes specification review from runtime validation.
