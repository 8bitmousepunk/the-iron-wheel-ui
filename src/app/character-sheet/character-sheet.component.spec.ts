import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideAngularSvgIcon } from 'angular-svg-icon';
import { environment } from '../../environments/environment.local';
import { sheetFixture } from './character-sheet.fixture';
import { CharacterSheetComponent } from './character-sheet.component';

@Component({ template: '' })
class RosterPlaceholder {}

describe('CharacterSheetComponent visit and save', () => {
  const api = `${environment.baseUrl}/characters`;
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: RosterPlaceholder },
          { path: ':id', component: CharacterSheetComponent }
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAngularSvgIcon()
      ]
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    const portraitsAndIcons = http.match(request => request.url.startsWith('/images/') ||
      request.url.endsWith('.svg'));
    for (const asset of portraitsAndIcons) asset.flush('<svg xmlns="http://www.w3.org/2000/svg"/>');
    http.verify();
  });

  async function open(id: string, newContainer = true) {
    const component = await harness.navigateByUrl(`/${id}`, CharacterSheetComponent);
    if (newContainer) http.expectOne(`${api}?compact=true`).flush([]);
    http.expectOne({ method: 'GET', url: `${api}/${id}` }).flush(sheetFixture(id));
    harness.detectChanges();
    return component;
  }

  function fail(request: ReturnType<HttpTestingController['expectOne']>) {
    request.flush(null, { status: 500, statusText: 'Server Error' });
    harness.detectChanges();
  }

  it('keeps the draft after a failed write and sends the same patch on retry', async () => {
    const sheet = await open('rowan');
    sheet.editor.changeSkill('mental', 'academics', 0);
    sheet.editor.changeSkill('mental', 'medicine', 1);
    sheet.editor.changeWillpower(3);
    sheet.onSave();
    sheet.onSave();

    const patch = http.expectOne({ method: 'PATCH', url: `${api}/rowan` });
    expect(patch.request.body).toEqual({
      willpower: 3, experience: 4, 'skills.mental.academics': 1, 'skills.mental.medicine.level': 2
    });
    fail(patch);
    expect(harness.routeNativeElement?.textContent).toContain('Could not save');
    expect(sheet.editor.draft()?.willpower).toBe(3);
    http.expectNone({ method: 'GET', url: `${api}/rowan` });

    sheet.onSave();
    const retry = http.expectOne({ method: 'PATCH', url: `${api}/rowan` });
    expect(retry.request.body).toEqual(patch.request.body);
    fail(retry);
    sheet.onRevert();
    expect(sheet.editor.draft()).toEqual(sheetFixture());
  });

  it('retries only GET after a confirmed save whose refresh failed', async () => {
    const sheet = await open('rowan');
    sheet.editor.changeWillpower(3);
    sheet.onSave();
    http.expectOne({ method: 'PATCH', url: `${api}/rowan` }).flush(null);
    fail(http.expectOne({ method: 'GET', url: `${api}/rowan` }));
    expect(harness.routeNativeElement?.textContent).toContain('Changes were saved');
    sheet.onSave();
    sheet.retryRefresh();
    http.expectNone({ method: 'PATCH', url: `${api}/rowan` });
    http.expectOne({ method: 'GET', url: `${api}/rowan` }).flush({ ...sheetFixture(), willpower: 3 });
    expect(sheet.editor.draft()?.willpower).toBe(3);
    expect(sheet.editor.patch()).toEqual({});
  });

  it('discards edits on switching sheets or leaving for the roster', async () => {
    let sheet = await open('rowan');
    sheet.editor.changeWillpower(3);
    await open('vale', false);
    sheet = await open('rowan', false);
    expect(sheet.editor.draft()?.willpower).toBe(4);

    sheet.editor.changeWillpower(3);
    await harness.navigateByUrl('/', RosterPlaceholder);
    sheet = await open('rowan');
    expect(sheet.editor.draft()?.willpower).toBe(4);
  });

  it('ignores a write outcome from an old visit to the same ID', async () => {
    let sheet = await open('rowan');
    sheet.editor.changeWillpower(3);
    sheet.onSave();
    const oldPatch = http.expectOne({ method: 'PATCH', url: `${api}/rowan` });
    await open('vale', false);
    sheet = await open('rowan', false);
    sheet.editor.changeArmor('melee', 1);

    oldPatch.flush(null);
    http.expectNone({ method: 'GET', url: `${api}/rowan` });
    expect(sheet.editor.patch()).toEqual({ 'armor.melee': 1 });
  });

  it('ignores a late refresh after switching to a different sheet', async () => {
    let sheet = await open('rowan');
    sheet.editor.changeWillpower(3);
    sheet.onSave();
    http.expectOne({ method: 'PATCH', url: `${api}/rowan` }).flush(null);
    const oldRefresh = http.expectOne({ method: 'GET', url: `${api}/rowan` });
    sheet = await open('vale', false);
    oldRefresh.flush({ ...sheetFixture(), willpower: 3 });

    expect(sheet.editor.draft()?.id).toBe('vale');
    expect(sheet.editor.draft()?.willpower).toBe(4);
  });
});
