import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormAsisComponent } from './form-asis.component';

describe('FormAsisComponent', () => {
  let component: FormAsisComponent;
  let fixture: ComponentFixture<FormAsisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormAsisComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormAsisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
