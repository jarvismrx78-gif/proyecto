import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManteleriaComponent } from './manteleria.component';

describe('ManteleriaComponent', () => {
  let component: ManteleriaComponent;
  let fixture: ComponentFixture<ManteleriaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManteleriaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManteleriaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
