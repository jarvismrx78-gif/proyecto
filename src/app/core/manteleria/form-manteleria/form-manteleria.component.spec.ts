import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormMAnteleriaComponent } from './form-manteleria.component';

describe('FormMAnteleriaComponent', () => {
  let component: FormMAnteleriaComponent;
  let fixture: ComponentFixture<FormMAnteleriaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormMAnteleriaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormMAnteleriaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
