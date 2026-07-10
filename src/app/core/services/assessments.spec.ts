import { TestBed } from '@angular/core/testing';

import { Assessments } from './assessments';

describe('Assessments', () => {
  let service: Assessments;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Assessments);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
