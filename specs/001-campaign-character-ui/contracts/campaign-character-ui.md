# Campaign Character UI and Service Contract

## Browser routes

| Route | Entry and visible behavior |
| --- | --- |
| `/login` | Email and password for an existing account, a password visibility toggle, and visible feedback for rejected credentials. Successful sign-in opens the roster. |
| `/` | Signed-in roster. Every entry is selectable by sheet ID and shows character and player names plus an available portrait. A successful empty response has its own message. A failed request shows an error and retry action. |
| `/:id` | Signed-in character sheet, opened by roster selection, sheet navigation, or direct link. Show a loading state until data arrives, identify the active navigation entry, and provide a route back to the roster. A failed sheet lookup displays a generic unavailable state and a route back. |
| Roster and sheet | Provide light and dark display choices and keep the selected choice through navigation and reload in the same browser. |

Signed-out visits to the roster or a direct sheet link go to sign-in before character data is shown. Portraits can be bundled filenames or absolute links. If an image is absent or fails to load, the name, link, and other character details remain usable.

## Sheet actions

- A valid edit changes the on-screen draft. Save and Revert are available when staged values differ from the fetched baseline.
- Revert resets staged play values and experience to that baseline. Leaving the sheet discards unsaved edits without prompting. Returning loads the saved sheet from the service.
- Save shows progress while the write is pending. A failed write preserves the draft so it can be retried or reverted. A confirmed write followed by a failed refresh offers a reload action that only reads the sheet.
- Changing routes ends the view's ownership of the draft and pending responses. A save submitted before leaving may still persist to its original character.

## Character service consumption

| UI interaction | Request | Handling |
| --- | --- | --- |
| Load the roster or sheet navigation | `GET /characters?compact=true` | Read the complete array of compact entries. Query parameter presence selects compact mode. Use IDs for navigation and show the array in the returned order. |
| Open or reload a sheet | `GET /characters/{id}` | Read the full sheet. An unsuccessful initial load maps to the unavailable state. An unsuccessful read after a confirmed save maps to refresh failure. |
| Save edited values | `PATCH /characters/{id}` with a JSON body | Send only changed values for the selected sheet. An empty successful response confirms the write. Fetch the updated representation with GET. |

For a changed numeric skill, a payload can contain `"skills.mental.academics": 1`. For a changed specialized skill, `"skills.mental.medicine.level": 2` updates its level while preserving the specialization. The two edits can be sent together. Health and merits are arrays, so the payload includes the complete current array when that field changes.

The backend owns endpoint behavior and wire validation. The UI handles sign-in at its routes. The documented character endpoints do not require a Firebase Auth header. [Backend REST contract](../../../../the-iron-wheel-api/specs/001-campaign-character-sheets/contracts/characters-rest.md), [UI data model](../data-model.md)
