import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Bullets } from './bullets';

describe('Bullets', () => {
  let component: Bullets;
  let fixture: ComponentFixture<Bullets>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Bullets]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Bullets);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
