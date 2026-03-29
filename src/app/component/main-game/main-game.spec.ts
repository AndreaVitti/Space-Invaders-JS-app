import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainGame } from './main-game';

describe('MainGame', () => {
  let component: MainGame;
  let fixture: ComponentFixture<MainGame>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MainGame]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MainGame);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
