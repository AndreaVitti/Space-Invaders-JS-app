import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnemyBullets } from './enemy-bullets';

describe('EnemyBullets', () => {
  let component: EnemyBullets;
  let fixture: ComponentFixture<EnemyBullets>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnemyBullets]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnemyBullets);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
