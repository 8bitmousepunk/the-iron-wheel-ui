import { Component, Input, inject } from '@angular/core';
import { NgxRepeatDirective } from 'ngx-repeat';
import { Character } from '../../characters';
import { StatsHealthIconPipe } from './stats-health-icon.pipe';
import { CharacterSheetService } from '../character-sheet.service';
import { IconComponent } from '../../icon/icon.component';
import { IconsToken } from '../../icons';

@Component({
  selector: 'app-stats',
  imports: [IconComponent, NgxRepeatDirective, StatsHealthIconPipe],
  templateUrl: './stats.component.html',
  styleUrl: './stats.component.css'
})
export class StatsComponent {
  @Input({ required: true }) character!: Character;

  readonly editor = inject(CharacterSheetService);
  readonly icons = inject(IconsToken);
}
