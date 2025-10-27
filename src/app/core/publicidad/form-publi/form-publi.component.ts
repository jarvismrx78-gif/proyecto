import { CommonModule } from '@angular/common';
import { Component,inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { PublicidadModel } from '../../../models/publicidad.model';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';

@Component({
  selector: 'app-form-publi',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PanelModule, ButtonModule],
  templateUrl: './form-publi.component.html',
  styleUrls: ['./form-publi.component.css']
})
export class FormPubliComponent {

  salir = output<boolean>();
  data = input<PublicidadModel | null>();
  fb = inject(FormBuilder);
  dbFire = inject(FirebaseService);

  error = signal<string>('');

  datosFormGroup = this.fb.group({
    salon: [this.data()?.salon ?? '', Validators.required],
    eventoId: [this.data()?.eventoId ?? '', Validators.required],
    descripcion: [this.data()?.descripcion ?? '', Validators.required],
    fechaInicio: [this.data()?.fechaInicio ?? '', Validators.required],
    fechaFin: [this.data()?.fechaFin ?? '', Validators.required],
  });

  editando = signal<boolean>(!!this.data()?.id);

  async guardar() {
    Object.keys(this.datosFormGroup.controls).forEach(key => {
      this.datosFormGroup.get(key)?.markAsTouched();
    });
    if (this.datosFormGroup.invalid) {
      this.error.set('Corregir errores');
      return;
    }
//hay que corregir 
    const formValue = this.datosFormGroup.value;
    const data_: PublicidadModel = {
      salon: formValue.salon ?? '',
      eventoId: formValue.eventoId ?? '',
      descripcion: formValue.descripcion ?? '',
      fechaInicio: formValue.fechaInicio ?? '',
      fechaFin: formValue.fechaFin ?? ''
    };

    try {
      if (this.editando()) {
        await this.dbFire.edit(PATHFireBase.Publicidad, this.data()?.id ?? '', data_);
        this.salir.emit(true);
      } else {
        const id = crypto.randomUUID();
        await this.dbFire.add(PATHFireBase.Publicidad, id, data_);
        this.salir.emit(true);
      }
    } catch (e: any) {
      this.error.set('No se pudo guardar: ' + (e?.message || ''));
    }
  }

  onSalir() { this.salir.emit(true); }

  hasError(field: string) {
    const control = this.datosFormGroup.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getErrorMessage(field: string): string {
    const control = this.datosFormGroup.get(field);
    if (!control?.errors) return '';
    if (control.errors['required']) return 'Este campo es obligatorio';
    return '';
  }

}
