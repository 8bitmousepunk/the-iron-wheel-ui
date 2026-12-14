# TheIronWheelUi

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.9.

## Development server

From the sibling `the-iron-wheel-api` repository, run `npm run start:local` to start the API and the Firebase Auth and Firestore emulators. Then run these commands in the UI repository.

```sh
npm ci
npm run start:local
```

Open [http://127.0.0.1:4200](http://127.0.0.1:4200). The local build uses `src/environments/environment.local.ts`. Create an email/password user in the Auth emulator before signing in. See the [local walkthrough](specs/001-campaign-character-ui/quickstart.md) for setup and test data.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

Run `npm run build:local` to build against the local emulators. For `npm run build`, supply the production Firebase web configuration and API `baseUrl` as the named `environment` export in the ignored `src/environments/environment.ts` file. Angular selects that file for production builds. Build artifacts go in `dist/`.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
