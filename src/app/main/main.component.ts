import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CharactersService, CharacterCompact } from '../characters';
import { characterPortraitUrl } from '../characters/character-portrait';
import { HeaderComponent } from '../header/header.component';
import { ThemeButtonComponent } from '../theme-button/theme-button.component';

type RosterState =
  | { status: 'loading' | 'failed' }
  | { status: 'loaded'; characters: CharacterCompact[] };

@Component({
  selector: 'app-main',
  imports: [HeaderComponent, RouterLink, ThemeButtonComponent],
  templateUrl: './main.component.html',
  styleUrl: './main.component.css'
})
export class MainComponent implements OnInit {
  private readonly charactersService = inject(CharactersService);
  private readonly destroyRef = inject(DestroyRef);

  readonly roster = signal<RosterState>({ status: 'loading' });
  readonly portraitUrl = characterPortraitUrl;

  ngOnInit(): void {
    this.loadRoster();
  }

  loadRoster(): void {
    this.roster.set({ status: 'loading' });
    this.charactersService.getAll({ compact: true }).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: characters => this.roster.set({ status: 'loaded', characters }),
      error: () => this.roster.set({ status: 'failed' })
    });
  }
}
