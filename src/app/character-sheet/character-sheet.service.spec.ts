import { HealthPoint } from '../characters';
import { sheetFixture } from './character-sheet.fixture';
import { CharacterSheetService } from './character-sheet.service';

describe('CharacterSheetService draft', () => {
  let service: CharacterSheetService;

  beforeEach(() => {
    service = new CharacterSheetService();
    service.load(sheetFixture());
  });

  it('stages both skills and keeps the specialization and neighboring skills', () => {
    service.changeSkill('mental', 'academics', 0);
    service.changeSkill('mental', 'medicine', 1);

    expect(service.draft()?.skills.mental.medicine).toEqual({ level: 2, specification: 'First aid' });
    expect(service.draft()?.skills.mental.science).toBe(0);
    expect(service.patch()).toEqual({
      'skills.mental.academics': 1,
      'skills.mental.medicine.level': 2,
      experience: 4
    });
  });

  it('reverts all edited fields and experience to the loaded baseline', () => {
    service.changeSkill('mental', 'academics', 0);
    service.changeSkill('mental', 'medicine', 1);
    service.changeMerit(0, 1);
    service.cycleHealth(0);
    service.changeWillpower(3);
    service.changeIntegrity(6);
    service.changeArmor('melee', 1);
    service.changeBeat(4);
    service.convertBeats();

    expect(service.draft()?.experience).toBe(4);
    expect(service.patch()).toEqual(jasmine.objectContaining({
      health: [HealthPoint.Bashing, HealthPoint.Healthy],
      merits: [{ name: 'Contacts', level: 2 }],
      'armor.melee': 1, willpower: 3, integrity: 6, beats: 0
    }));
    service.revert();
    expect(service.draft()).toEqual(sheetFixture());
    expect(service.patch()).toEqual({});
  });

  it('enforces capacities and experience and refunds a staged rating increase', () => {
    service.load({ ...sheetFixture(), willpower: 0, integrity: 0, experience: 2 });
    service.changeArmor('ranged', -1);
    service.changeWillpower(-1);
    service.changeIntegrity(-1);
    expect(service.patch()).toEqual({});

    service.changeSkill('mental', 'academics', 0);
    service.changeMerit(0, 1);
    service.changeIntegrity(0);
    expect(service.patch()).toEqual({ 'skills.mental.academics': 1, experience: 0 });

    service.changeSkill('mental', 'academics', 0);
    expect(service.patch()).toEqual({});
  });
});
