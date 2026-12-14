import { Component, inject, input } from '@angular/core';
import { KeyValuePipe } from '@angular/common';
import { Skill, Skills } from '../../characters';
import { CharacterSheetService } from '../character-sheet.service';
import { SkillLevelComponent } from '../skill-level/skill-level.component';

@Component({
  selector: 'app-skill-set',
  imports: [KeyValuePipe, SkillLevelComponent],
  templateUrl: './skill-set.component.html',
  styleUrl: './skill-set.component.css'
})
export class SkillSetComponent {
  readonly skillSet = input.required<Record<string, Skill>>();
  readonly group = input<keyof Skills>();

  private readonly editor = inject(CharacterSheetService);

  level(skill: Skill): number {
    return typeof skill === 'number' ? skill : skill.level;
  }

  selectPoint(key: string, index: number): void {
    const group = this.group();
    if (group) this.editor.changeSkill(group, key, index);
  }
}
