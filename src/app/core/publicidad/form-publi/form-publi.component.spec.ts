import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormPubliComponent } from './form-publi.component';

describe('FormPubliComponent', () => {
  let component: FormPubliComponent;
  let fixture: ComponentFixture<FormPubliComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormPubliComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormPubliComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
