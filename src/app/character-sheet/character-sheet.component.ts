import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { Character, CharactersService } from '../characters';
import { characterPortraitUrl } from '../characters/character-portrait';
import { CharacterSheetService } from './character-sheet.service';
import { HeaderComponent } from '../header/header.component';
import { StatsComponent } from './stats/stats.component';
import { MeritsComponent } from './merits/merits.component';
import { StatsAdditionalComponent } from './stats-additional/stats-additional.component';
import { SkillSetComponent } from './skill-set/skill-set.component';
import { ThemeButtonComponent } from '../theme-button/theme-button.component';

type SheetStatus = 'loading' | 'unavailable' | 'ready' | 'saving' | 'write-failed'
  | 'refreshing' | 'refresh-failed';

interface SheetVisit {
  readonly id: string;
}

@Component({
  selector: 'app-character-sheet',
  imports: [AsyncPipe, RouterLink, RouterLinkActive, HeaderComponent, StatsComponent, MeritsComponent,
    StatsAdditionalComponent, SkillSetComponent, ThemeButtonComponent],
  providers: [CharacterSheetService],
  templateUrl: './character-sheet.component.html',
  styleUrl: './character-sheet.component.css'
})
export class CharacterSheetComponent implements OnInit {
  private readonly charactersService = inject(CharactersService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private visit: SheetVisit | null = null;

  readonly editor = inject(CharacterSheetService);
  readonly status = signal<SheetStatus>('loading');
  readonly portraitUrl = characterPortraitUrl;
  readonly portraitFailed = signal(false);
  readonly characters$ = this.charactersService.getAll({ compact: true }).pipe(catchError(() => of([])));

  ngOnInit(): void {
    this.route.paramMap.pipe(
      map(params => params.get('id')!),
      distinctUntilChanged(),
      map(id => ({ id })),
      tap(visit => {
        this.visit = visit;
        this.editor.clear();
        this.portraitFailed.set(false);
        this.status.set('loading');
      }),
      switchMap(visit => this.charactersService.get(visit.id).pipe(
        map(character => ({ visit, character })),
        catchError(() => of({ visit, character: null }))
      )),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(({ visit, character }) => {
      if (this.visit !== visit) return;

      if (character) {
        this.showCharacter(character);
      } else {
        this.status.set('unavailable');
      }
    });
  }

  onRevert(): void {
    if (!this.canEdit) return;

    this.editor.revert();
    this.status.set('ready');
  }

  onSave(): void {
    const visit = this.visit;
    if (!visit || !this.canEdit || !this.editor.dirty()) return;

    const patch = this.editor.patch();
    this.editor.setEditable(false);
    this.status.set('saving');
    this.charactersService.patch(visit.id, patch).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: () => {
        if (this.visit === visit) this.refresh(visit);
      },
      error: () => {
        if (this.visit !== visit) return;

        this.editor.setEditable(true);
        this.status.set('write-failed');
      }
    });
  }

  retryRefresh(): void {
    if (this.visit && this.status() === 'refresh-failed') this.refresh(this.visit);
  }

  private get canEdit(): boolean {
    return this.status() === 'ready' || this.status() === 'write-failed';
  }

  private refresh(visit: SheetVisit): void {
    this.status.set('refreshing');
    this.charactersService.get(visit.id).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: character => {
        if (this.visit === visit) this.showCharacter(character);
      },
      error: () => {
        if (this.visit === visit) this.status.set('refresh-failed');
      }
    });
  }

  private showCharacter(character: Character): void {
    if (this.editor.draft()?.imageUrl !== character.imageUrl) this.portraitFailed.set(false);

    this.editor.load(character);
    this.status.set('ready');
  }
}
