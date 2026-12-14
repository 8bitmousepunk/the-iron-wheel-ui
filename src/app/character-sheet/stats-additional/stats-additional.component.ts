import { Component, Input, inject } from '@angular/core';
import { NgxRepeatDirective } from 'ngx-repeat';
import { Character } from '../../characters';
import { CharacterSheetService } from '../character-sheet.service';
import { IconComponent } from '../../icon/icon.component';
import { IconsToken } from '../../icons';

@Component({
  selector: 'app-stats-additional',
  imports: [IconComponent, NgxRepeatDirective],
  templateUrl: './stats-additional.component.html',
  styleUrl: './stats-additional.component.css'
})
export class StatsAdditionalComponent {
  @Input({ required: true }) character!: Character;

  readonly editor = inject(CharacterSheetService);
  readonly icons = inject(IconsToken);
  readonly maxBeats = 5;
  readonly statsList = [
    { key: 'size', label: 'Size' },
    { key: 'speed', label: 'Speed' },
    { key: 'defense', label: 'Defense' },
    { key: 'initiative', label: 'Initiative' }
  ] as const;
}
