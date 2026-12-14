import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { connectAuthEmulator, getAuth, provideAuth } from '@angular/fire/auth';
import { provideAngularSvgIcon } from 'angular-svg-icon';

import { environment } from '../environments/environment.local';
import { routes } from './app.routes';
import { authInterceptor } from './auth/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideFirebaseApp(() => initializeApp({
      apiKey: environment.apiKey,
      authDomain: environment.authDomain,
      databaseURL: environment.databaseURL,
      projectId: environment.projectId,
      storageBucket: environment.storageBucket,
      messagingSenderId: environment.messagingSenderId,
      appId: environment.appId
    })),
    provideAuth(() => {
      const auth = getAuth();
      if ('authEmulatorUrl' in environment && typeof environment.authEmulatorUrl === 'string') {
        connectAuthEmulator(auth, environment.authEmulatorUrl, { disableWarnings: true });
      }
      return auth;
    }),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAngularSvgIcon()
  ]
};
