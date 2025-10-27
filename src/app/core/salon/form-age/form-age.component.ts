import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { SalonModel } from '../../../models/salon.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-form-age',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PanelModule, ButtonModule],
  templateUrl: './form-age.component.html',
  styleUrls: ['./form-age.component.css']
})
export class FormAgeComponent {

  salir = output<boolean>();
  data = input<SalonModel | null>();
  fb = inject(FormBuilder);
  dbFire = inject(FirebaseService);

  error = signal<string>('');

  // Formulario reactivo
  datosFormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    descripcion: ['', [Validators.required, Validators.minLength(5)]],
    celular: ['', [Validators.required, Validators.pattern('^[0-9]{8,}$')]],
    imagen: ['', [Validators.required, Validators.minLength(5)]],
  });

  // Cuando cambia la data (modo edición), se actualiza el formulario automáticamente
  constructor() {
    effect(() => {
      const d = this.data();
      if (d) {
        this.datosFormGroup.patchValue({
          nombre: d.nombre ?? '',
          descripcion: d.descripcion ?? '',
          celular: d.celular ?? '',
          imagen: d.imagen ?? ''
        });
      }
    });
  }

  editando = computed(() => !!this.data()?.id);

  enviar() {
    this.guardar();
  }

  async guardar() {
    Object.keys(this.datosFormGroup.controls).forEach(key => {
      this.datosFormGroup.get(key)?.markAsTouched();
    });

    if (this.datosFormGroup.invalid) {
      this.error.set('Corregir los errores antes de guardar');
      return;
    }

    const data_ = this.datosFormGroup.getRawValue();

    try {
      if (this.editando()) {
        await this.dbFire.edit(PATHFireBase.Salones, this.data()?.id ?? '', data_);
      } else {
        const uid = uuidv4();
        await this.dbFire.add(PATHFireBase.Salones, uid, data_);
      }
      this.salir.emit(true);
    } catch (e: any) {
      this.error.set('No se pudo guardar. ' + (e?.message || ''));
    }
  }

  onSalir() {
    this.salir.emit(true);
  }

  hasError(field: string) {
    const control = this.datosFormGroup.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getErrorMessage(field: string): string {
    const control1 = this.datosFormGroup.get(field);
    if (!control1?.errors) return '';
    if (control1.errors['required']) return 'Este campo es obligatorio';
    if (control1.errors['minlength'])
      return 'Debe tener al menos ' + control1.errors['minlength'].requiredLength + ' caracteres';
    if (control1.errors['pattern']) return 'Debe ser un número de celular válido';
    return '';
  }
}
