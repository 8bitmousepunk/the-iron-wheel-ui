import { Component, Input, inject, output } from '@angular/core';
import { NgxRepeatDirective } from 'ngx-repeat';
import { IconComponent } from '../../icon/icon.component';
import { IconsToken } from '../../icons';

@Component({
  selector: 'app-skill-level',
  imports: [NgxRepeatDirective, IconComponent],
  templateUrl: './skill-level.component.html',
  styleUrl: './skill-level.component.css'
})
export class SkillLevelComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) level!: number;
  @Input() editable = false;

  readonly maxLevel = 5;
  readonly pointSelected = output<number>();
  readonly icons = inject(IconsToken);

  onPointClick(index: number): void {
    if (this.editable) this.pointSelected.emit(index);
  }
}
