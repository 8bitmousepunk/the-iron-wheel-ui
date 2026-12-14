# Quickstart for Campaign Character UI

Use this guide to validate the planned behavior after implementation. Start with a clean local character store and use an authorized Firebase test account for email/password sign-in.

## Start the local character API and UI

1. From the sibling `the-iron-wheel-api` repository, use **Start a clean emulator and API** in the [backend quickstart](../../../the-iron-wheel-api/specs/001-campaign-character-sheets/quickstart.md). Start the local Firestore emulator and API listener. The UI guide uses `http://127.0.0.1:3000` for the API.
2. From the UI repository root, install dependencies with `npm ci` using Node.js 22. Supply the ignored `src/environments/environment.ts` with a named `environment` export. Set `baseUrl` to `http://127.0.0.1:3000` and populate `apiKey`, `authDomain`, `databaseURL`, `projectId`, `storageBucket`, `messagingSenderId`, and `appId` from the authorized Firebase web app configuration. Use an existing test account in that Firebase project.
3. Run `npm start -- --host 127.0.0.1` from the UI repository root. Open `http://127.0.0.1:4200`. In a fresh browser session, verify that opening either the roster or a direct sheet URL first presents sign-in. Try incorrect credentials, then sign in with the test account. Confirm the roster shows an empty result while the API is online.

The character API stays local during the browser walkthrough, while sign-in uses the configured Firebase project. A fresh checkout needs its own local environment module.

## Seed four sheets

With the clean API still running, follow **Verify empty, create, and retrieve** and **Verify full and compact rosters** in the backend quickstart. Stop before **Verify edits and removal**. Retain the same shell session with `base`, `profile`, `id`, and `second_id` set. The first sheet has no portrait, the second has the same character name and a different player name. In that shell, run the following to add two sheets and give the first sheet enough experience for the editing checks.

```sh
curl -fsS -X PATCH -H 'Content-Type: application/json' \
  -d '{"beats":4,"experience":8,"merits":[{"name":"Contacts","level":1}]}' \
  "$base/$id"
printf '%s' "$profile" |
  jq '. + {name:"Vale", imageUrl:"daniel_walker.jpg"}' |
  curl -fsS -H 'Content-Type: application/json' --data-binary @- "$base"
printf '%s' "$profile" |
  jq '. + {name:"Ash", imageUrl:"missing-validation-portrait.jpg"}' |
  curl -fsS -H 'Content-Type: application/json' --data-binary @- "$base"
curl -fsS "$base?compact=true" | jq -e 'length == 4'
```

## Validate roster, navigation, and display

- Reload the signed-in roster. Verify all four sheets are selectable, repeated names open their own records, the bundled portrait displays, and entries remain usable with missing or failed images.
- Open the first sheet from the roster, switch to the second using sheet navigation, and check that the active entry changes. Return to the roster and open a known sheet directly using its ID. A non-existent ID should show the sheet-unavailable state and allow returning to the roster.
- Temporarily stop the loopback API and reload the roster. Expect a visible failure, distinct from the earlier empty result. Restart the API and use the roster retry action. Expect the four entries again.
- In a fresh browser profile, confirm the initial theme is light. Switch to dark, open a sheet, reload it, and switch back. Confirm the preference persists after navigation and reload in that browser.

## Validate draft, save, and recovery

1. Open the first sheet. Increase Academics and Medicine in the same skill group and raise Contacts by one. Add a beat and convert the five beats into one experience. The initial eight experience should become four after the two skill purchases, the merit purchase, and the conversion. Expect Revert to restore all five staged effects, including the original experience and beats.
2. Make a new unsaved change. Return to the roster or switch directly to the second sheet, then reopen the first. Expect the previously saved value with no leave prompt. Make an unsaved change again and verify the same behavior using the other navigation path.
3. Raise Academics and Medicine again, change willpower, and save. Watch the browser network log for one successful PATCH followed by a GET of the same ID. Reopen the sheet and confirm both skill updates and the willpower change. Verify the existing medicine specialization and an untouched skill with a fresh read.

   ```sh
   curl -fsS "$base/$id" | jq -e '
     .skills.mental.academics == 1 and
     .skills.mental.medicine == {level: 2, specification: "First aid"} and
     .skills.mental.science == 0 and
     .willpower == 3 and .experience == 4
   '
   ```

   For this check, lower willpower by one from its initial value of four. The fixture leaves Science at zero.
4. With a new unsaved edit, stop the API before selecting Save. Confirm that a write error is shown and the draft remains available. Restart the API and verify that retry can save the draft or Revert can restore the baseline.
5. Exercise the case where PATCH succeeds and the next GET fails using the Angular HTTP test harness. Confirm that the view reports a refresh failure, the read retry issues only another GET, and the received sheet becomes the new baseline. Exercise late responses after changing sheets or leaving and reopening the same ID. A previous visit must not overwrite the active view.

Run the targeted Angular tests and build from the UI repository root after supplying the environment module and installing Chrome or Chromium for Karma.

```sh
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
```

For SC-001, use this four-character roster with at least five representative participants. Record whether each participant signs in and opens the named sheet without assistance within 60 seconds on the first attempt. The target is at least 80%. [Specification](spec.md), [UI and service contract](contracts/campaign-character-ui.md)
