import { Injectable, computed, signal } from '@angular/core';
import { cloneDeep, isEqual } from 'es-toolkit';
import { Armor, Character, CharacterPatch, HealthPoint, Skill, Skills } from '../characters';

const healthStates = Object.values(HealthPoint);
const scalarFields = ['willpower', 'integrity', 'beats', 'experience'] as const;
const armorFields = ['melee', 'ranged'] as const;
const skillGroups = ['mental', 'physical', 'social'] as const;
const maxRating = 5;
const beatsPerExperience = 5;

function skillLevel(skill: Skill): number {
  return typeof skill === 'number' ? skill : skill.level;
}

function ratingAdjustment(index: number, level: number, baseline: number): number {
  if (index === level && level < maxRating) return 1;
  if (index === level - 1 && level > baseline) return -1;
  return 0;
}

@Injectable()
export class CharacterSheetService {
  private baseline: Character | null = null;
  private readonly working = signal<Character | null>(null);
  private editable = false;

  readonly draft = this.working.asReadonly();
  readonly patch = computed<CharacterPatch>(() => {
    const draft = this.working();
    const baseline = this.baseline;
    if (!draft || !baseline) return {};

    const changes: CharacterPatch = {};
    for (const key of scalarFields) {
      if (draft[key] !== baseline[key]) changes[key] = draft[key];
    }
    if (!isEqual(draft.health, baseline.health)) changes.health = draft.health;
    if (!isEqual(draft.merits, baseline.merits)) changes.merits = draft.merits;
    for (const key of armorFields) {
      if (draft.armor[key] !== baseline.armor[key]) changes[`armor.${key}`] = draft.armor[key];
    }
    for (const group of skillGroups) {
      const original: Record<string, Skill> = baseline.skills[group];
      for (const [key, skill] of Object.entries(draft.skills[group])) {
        if (skillLevel(skill) === skillLevel(original[key])) continue;

        const suffix = typeof skill === 'number' ? '' : '.level';
        changes[`skills.${group}.${key}${suffix}`] = skillLevel(skill);
      }
    }
    return changes;
  });
  readonly dirty = computed(() => Object.keys(this.patch()).length > 0);

  load(character: Character): void {
    this.baseline = cloneDeep(character);
    this.baseline.armor = { melee: character.armor?.melee ?? 0, ranged: character.armor?.ranged ?? 0 };
    this.working.set(cloneDeep(this.baseline));
    this.editable = true;
  }

  clear(): void {
    this.baseline = null;
    this.working.set(null);
    this.editable = false;
  }

  setEditable(editable: boolean): void {
    this.editable = editable;
  }

  revert(): void {
    if (this.editable && this.baseline) this.working.set(cloneDeep(this.baseline));
  }

  cycleHealth(index: number): void {
    const draft = this.current;
    if (!draft || index < 0 || index >= draft.health.length) return;

    const health = [...draft.health];
    health[index] = healthStates[(healthStates.indexOf(health[index]) + 1) % healthStates.length];
    this.working.set({ ...draft, health });
  }

  changeWillpower(index: number): void {
    const draft = this.current;
    if (!draft) return;

    if (index === draft.willpower - 1 && draft.willpower > 0) {
      this.working.set({ ...draft, willpower: draft.willpower - 1 });
    } else if (index === draft.willpower && draft.willpower < draft.maxWillpower) {
      this.working.set({ ...draft, willpower: draft.willpower + 1 });
    }
  }

  changeIntegrity(index: number): void {
    const draft = this.current;
    if (!draft) return;

    if (index === draft.integrity - 1 && draft.integrity > 0) {
      this.working.set({ ...draft, integrity: draft.integrity - 1 });
    } else if (index === draft.integrity && draft.integrity < draft.maxIntegrity && draft.experience >= 2) {
      this.working.set({ ...draft, integrity: draft.integrity + 1, experience: draft.experience - 2 });
    }
  }

  changeArmor(type: keyof Armor, adjustment: -1 | 1): void {
    const draft = this.current;
    if (!draft || draft.armor[type] + adjustment < 0) return;

    this.working.set({ ...draft, armor: { ...draft.armor, [type]: draft.armor[type] + adjustment } });
  }

  changeBeat(index: number): void {
    const draft = this.current;
    if (!draft) return;

    if (index === draft.beats && draft.beats < beatsPerExperience) {
      this.working.set({ ...draft, beats: draft.beats + 1 });
    } else if (index === draft.beats - 1 && draft.beats > 0) {
      this.working.set({ ...draft, beats: draft.beats - 1 });
    }
  }

  convertBeats(): void {
    const draft = this.current;
    if (draft?.beats !== beatsPerExperience) return;

    this.working.set({ ...draft, beats: 0, experience: draft.experience + 1 });
  }

  changeMerit(index: number, point: number): void {
    const draft = this.current;
    const merit = draft?.merits[index];
    const initial = this.baseline?.merits[index];
    if (!draft || !merit || !initial) return;

    const adjustment = ratingAdjustment(point, merit.level, initial.level);
    if (!adjustment || draft.experience < adjustment) return;

    const merits = [...draft.merits];
    merits[index] = { ...merit, level: merit.level + adjustment };
    this.working.set({ ...draft, merits, experience: draft.experience - adjustment });
  }

  changeSkill(group: keyof Skills, key: string, point: number): void {
    const draft = this.current;
    if (!draft || !this.baseline) return;

    const skills: Record<string, Skill> = draft.skills[group];
    const initialSkills: Record<string, Skill> = this.baseline.skills[group];
    const skill = skills[key];
    if (!Object.hasOwn(skills, key)) return;

    const level = skillLevel(skill);
    const adjustment = ratingAdjustment(point, level, skillLevel(initialSkills[key]));
    const cost = 2 * adjustment;
    if (!adjustment || draft.experience < cost) return;

    const updated = typeof skill === 'number' ? level + adjustment : { ...skill, level: level + adjustment };
    this.working.set({
      ...draft,
      skills: { ...draft.skills, [group]: { ...skills, [key]: updated } },
      experience: draft.experience - cost
    });
  }

  private get current(): Character | null {
    return this.editable ? this.working() : null;
  }
}
