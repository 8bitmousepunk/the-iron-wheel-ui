import { Component, Input, inject } from '@angular/core';
import { Character } from '../../characters';
import { SkillLevelComponent } from '../skill-level/skill-level.component';
import { CharacterSheetService } from '../character-sheet.service';

@Component({
  selector: 'app-merits',
  imports: [SkillLevelComponent],
  templateUrl: './merits.component.html',
  styleUrl: './merits.component.css'
})
export class MeritsComponent {
  @Input({ required: true }) character!: Character;

  readonly editor = inject(CharacterSheetService);
}
