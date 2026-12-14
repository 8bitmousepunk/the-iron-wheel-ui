import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { fakeAsync, flushMicrotasks, TestBed } from '@angular/core/testing';
import { Auth } from '@angular/fire/auth';
import { environment } from '../../environments/environment.local';
import { ApiService } from '../api/api.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  const charactersUrl = `${environment.baseUrl}/characters`;
  const getIdToken = jasmine.createSpy('getIdToken');
  const auth = {
    authStateReady: jasmine.createSpy('authStateReady'),
    currentUser: null as { getIdToken: () => Promise<string> } | null,
  };
  let http: HttpTestingController;
  let api: ApiService;

  beforeEach(() => {
    getIdToken.calls.reset();
    getIdToken.and.resolveTo('firebase-id-token');
    auth.authStateReady.calls.reset();
    auth.authStateReady.and.resolveTo();
    auth.currentUser = { getIdToken };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: Auth, useValue: auth },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(ApiService);
  });

  afterEach(() => http.verify());

  it('sends the current Firebase ID token for every API method', fakeAsync(() => {
    api.get('characters', { params: { compact: true } }).subscribe();
    api.post('characters', { name: 'Rowan' }).subscribe();
    flushMicrotasks();

    const list = http.expectOne({ method: 'GET', url: `${charactersUrl}?compact=true` });
    expect(list.request.headers.get('Authorization')).toBe('Bearer firebase-id-token');
    list.flush([]);
    const create = http.expectOne({ method: 'POST', url: charactersUrl });
    expect(create.request.headers.get('Authorization')).toBe('Bearer firebase-id-token');
    create.flush({ id: 'rowan' });

    getIdToken.and.resolveTo('refreshed-id-token');
    api.patch('characters/rowan', { willpower: 3 }).subscribe();
    api.delete('characters/rowan').subscribe();
    flushMicrotasks();

    for (const method of ['PATCH', 'DELETE']) {
      const request = http.expectOne({ method, url: `${charactersUrl}/rowan` });
      expect(request.request.headers.get('Authorization')).toBe('Bearer refreshed-id-token');
      request.flush(null);
    }
    expect(getIdToken).toHaveBeenCalledTimes(4);
  }));

  it('waits for Firebase to restore the signed-in user', fakeAsync(() => {
    let finishAuth: () => void = () => {};
    auth.currentUser = null;
    auth.authStateReady.and.returnValue(new Promise<void>(resolve => { finishAuth = resolve; }));

    api.get('characters').subscribe();
    flushMicrotasks();
    http.expectNone(charactersUrl);

    auth.currentUser = { getIdToken };
    finishAuth();
    flushMicrotasks();
    const request = http.expectOne(charactersUrl);
    expect(request.request.headers.get('Authorization')).toBe('Bearer firebase-id-token');
    request.flush([]);
  }));

  it('does not reuse a bearer token after sign-out', fakeAsync(() => {
    api.get('characters').subscribe();
    flushMicrotasks();
    const signedInRequest = http.expectOne(charactersUrl);
    expect(signedInRequest.request.headers.get('Authorization')).toBe('Bearer firebase-id-token');
    signedInRequest.flush([]);

    auth.currentUser = null;
    api.get('characters').subscribe({ error: error => expect(error.status).toBe(401) });
    flushMicrotasks();
    const signedOutRequest = http.expectOne(charactersUrl);
    expect(signedOutRequest.request.headers.has('Authorization')).toBeFalse();
    signedOutRequest.flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(getIdToken).toHaveBeenCalledTimes(1);
  }));

  it('leaves Firebase sign-in, static assets, and other hosts outside the API scope', () => {
    const client = TestBed.inject(HttpClient);
    const login = 'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword';
    const icon = '/images/icon.svg';
    const lookalike = `${environment.baseUrl}.example.org/characters`;
    client.post(login, {}).subscribe();
    client.get(icon).subscribe();
    client.get(lookalike).subscribe();

    for (const url of [login, icon, lookalike]) {
      const request = http.expectOne(url);
      expect(request.request.headers.has('Authorization')).toBeFalse();
      request.flush({});
    }
    expect(auth.authStateReady).not.toHaveBeenCalled();
    expect(getIdToken).not.toHaveBeenCalled();
  });
});
