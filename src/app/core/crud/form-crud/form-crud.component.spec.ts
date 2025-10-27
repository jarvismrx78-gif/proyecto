import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormCrudComponent } from './form-crud.component';
import { input, output } from '@angular/core';
import { UsuarioModel } from '../../../models/usuario.model';

describe('FormCrudComponent', () => {
  //salir = output<boolean>();
  
  let component: FormCrudComponent;
  let fixture: ComponentFixture<FormCrudComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormCrudComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormCrudComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
