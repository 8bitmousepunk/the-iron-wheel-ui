# Data Model for Campaign Character UI

The existing TypeScript models describe the returned data. The character service remains the source for saved records. [Backend data model](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/data-model.md)

## Entities

| Entity | Fields and relationships | Lifetime |
| --- | --- | --- |
| Campaign participant | Firebase Auth user and session. The account grants entry to the UI. A sheet's player name is a display label. | Restored by the existing browser auth configuration while the session is valid. |
| Roster entry | Sheet ID, character name, player name, optional portrait reference. IDs identify sheets even when names repeat. | One entry per compact record returned by the character service. |
| Character sheet | Roster fields plus age, virtue, vice, concept, current and maximum health, willpower, and integrity, merits, size, speed, defense, initiative, melee and ranged armor, beats, experience, and grouped attributes and skills. Each skill has a rating and may have a specialization. | Loaded by ID and used as the baseline for the current sheet visit. |
| Sheet draft | Current editable values and their differences from the baseline. Includes health, willpower, integrity, both armor values, beats, experience, existing merit ratings, and skill ratings. | In memory for one visit to a sheet. Cleared on Revert, on leaving the sheet, or when a confirmed save supersedes the draft. |
| Theme preference | Light or dark. | Local to the browser. Light is used when no choice has been stored. |

## Validation and editing

- Keep each health box in one of the four existing states. Preserve the backend spelling `agravated` for aggravated health when reading or writing.
- Respect the displayed capacities for willpower and integrity and the zero floor for armor.
- Convert five beats into one experience. Charge two experience per integrity or skill increase and one per merit increase. The draft cannot spend more experience than it has.
- The current controls use five displayed dots for skills and merits. The supported changes apply to ratings on the loaded sheet. Profile details, capacities, attributes, skill specializations, and merit names are displayed or preserved as existing sheet data.
- Construct patches from staged differences. A numeric skill changes at its skill path, while a specialized skill changes at its nested level path. Send changed health and merits as complete arrays, as required by the backend update behavior.

## State transitions

| Starting state | Event | Result |
| --- | --- | --- |
| Loading | Current sheet arrives | Store the fetched sheet as the baseline and show it with a clean draft. |
| Loading | Current sheet fails to load | Show that the sheet is unavailable and offer a return to the roster. |
| Ready | Valid edit | Update the draft and expose Save and Revert when values differ from the baseline. |
| Dirty | Revert | Restore the baseline across controls and experience and clear the draft differences. |
| Dirty or write failed | Leave the sheet | Clear the draft without a prompt. A later visit starts by loading the saved record. |
| Dirty or write failed | Save or retry | Capture the sheet ID and draft-derived payload for this visit, then show save progress. |
| Saving | PATCH fails | Keep the draft available with a visible error and retry or revert actions. |
| Saving | PATCH succeeds | Mark the write confirmed and refresh with a GET by the same ID. |
| Refreshing | GET succeeds | Replace the baseline with the returned sheet and show the clean state. |
| Refreshing | GET fails | Show a refresh failure and let the participant retry the GET. |
| Any state | Another sheet or the roster opens | End the old visit. Late load or save responses from it cannot change the newly active view. A write already submitted can still be stored by the character service. |
