# Research for Campaign Character UI

## Existing app and authentication

**Decision** — Keep the existing Angular web application, Firebase Auth email/password flow, and authenticated routes for the roster and sheets. Keep the browser theme preference in the existing theme service.

**Rationale** — These entry points already exist and satisfy the specification's sign-in and display scope. The REST contract permits character requests without an authentication header. A display name on a roster entry represents a player label and has no defined account relationship.

**Alternatives considered** — New account flows, theme storage on the server, and API authorization would extend past the documented UI scope. [REST contract](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/contracts/characters-rest.md)

## Roster and portraits

**Decision** — Keep compact reads for roster and sheet navigation, full reads by ID, and distinct empty and failure states. Preserve existing bundled portrait filenames and support absolute links already demonstrated in the backend quickstart. When an image is absent or unavailable, keep the character name and its navigation available.

**Rationale** — IDs distinguish entries with duplicate names. The compact response carries only the needed roster fields and the portrait field is optional. The UI currently serves local images from `public/images`, while the backend quickstart uses an absolute URL.

**Alternatives considered** — Full-sheet list reads would fetch data that the roster does not display. Treating every portrait string as a bundled filename would break links in the contract's example. [REST contract](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/contracts/characters-rest.md), [Backend quickstart](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/quickstart.md)

## Sheet draft and update

**Decision** — Use a saved baseline and a separate working draft for the displayed sheet. Show attributes as display-only, track staged edits to the supported play-state controls, and restore all staged values on Revert. Build the save payload from staged differences. Send dotted updates for changed skill values and for the level of a skill that has a specialization.

**Rationale** — The current sheet can lose edits to two skills in one group, and reverting can leave draft values in child controls. The mental attribute control can currently spend experience while making an attribute change that is never saved. Attributes are outside the spec's editable fields. Dotted updates preserve neighboring values and a specialization's other data. Health and merits are array-valued, so send each changed array as a complete field.

**Alternatives considered** — Saving a complete sheet or a complete skill group risks overwriting values the participant did not edit. Independent child baselines do not guarantee that Revert restores the values used to build a save. [REST contract](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/contracts/characters-rest.md), [Backend data model](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/data-model.md)

## Save result and refresh

**Decision** — Capture the selected sheet ID and payload when saving. Treat the empty successful PATCH response as confirmation and then reload that sheet. Preserve the draft and expose retry or revert after write failure. After a confirmed write with a failed reload, offer a read-only retry. Apply asynchronous outcomes only to the active sheet visit that initiated the operation.

**Rationale** — The contract returns no updated body after PATCH, and the specification requires different recovery after a failed write and a failed refresh. Scoping each result by sheet avoids applying a late response to a different character.

**Alternatives considered** — Retrying the write after a failed refresh would resend a confirmed operation. Treating the local draft as the final saved representation would bypass the required reload. [REST contract](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/contracts/characters-rest.md)

## Validation setup

**Decision** — Use the configured Angular test runner and the documented loopback character API for validation. Browser acceptance also requires an authorized Firebase test web configuration and an existing test account for the UI's current sign-in flow.

**Rationale** — The backend already documents a local isolated Firestore setup. The UI lacks an Auth emulator connection and reads its API base and Firebase web settings from the ignored `src/environments/environment.ts`. The baseline TypeScript check passed with the installed Node 22 runtime once the local module was available.

**Alternatives considered** — The existing character API can operate locally without using campaign data. Adding an Auth emulator integration would be a separate change from the configured email/password flow. [Backend quickstart](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/quickstart.md)

## Navigation with an unsaved draft

**Decision** — Discard unsaved edits immediately on leaving a character sheet, including when switching directly to another sheet. Returning to the sheet loads its saved values.

**Rationale** — The project owner confirmed the existing discard behavior. The draft belongs to a single visit to a sheet.

**Alternatives considered** — A leave confirmation interrupts navigation. Restoring the draft would require retaining unsaved state after leaving the sheet.
