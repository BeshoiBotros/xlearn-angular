import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuizzesAssignments } from './quizzes-assignments';

describe('QuizzesAssignments', () => {
  let component: QuizzesAssignments;
  let fixture: ComponentFixture<QuizzesAssignments>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuizzesAssignments],
    }).compileComponents();

    fixture = TestBed.createComponent(QuizzesAssignments);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
