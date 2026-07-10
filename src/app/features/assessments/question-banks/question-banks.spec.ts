import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuestionBanks } from './question-banks';

describe('QuestionBanks', () => {
  let component: QuestionBanks;
  let fixture: ComponentFixture<QuestionBanks>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuestionBanks],
    }).compileComponents();

    fixture = TestBed.createComponent(QuestionBanks);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
