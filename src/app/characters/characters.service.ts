import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Character, CharacterCompact, CharacterPatch } from './characters.model';
import { ApiService } from '../api/api.service';

@Injectable({
  providedIn: 'root'
})
export class CharactersService {
  private apiService = inject(ApiService);

  getAll(options: { compact: true }): Observable<CharacterCompact[]>;
  getAll(options?: { compact?: false }): Observable<Character[]>;
  getAll(options?: { compact?: boolean }): Observable<CharacterCompact[] | Character[]>;
  getAll(options?: { compact?: boolean }): Observable<CharacterCompact[] | Character[]> {
    if (options?.compact) {
      return this.apiService.get<CharacterCompact[]>('characters', { params: { compact: true } });
    }
    return this.apiService.get<Character[]>('characters');
  }

  get(id: string): Observable<Character> {
    return this.apiService.get<Character>(`characters/${encodeURIComponent(id)}`);
  }

  patch(id: string, changes: CharacterPatch): Observable<null> {
    return this.apiService.patch<null>(`characters/${encodeURIComponent(id)}`, changes);
  }
}
