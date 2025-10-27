import { Component, computed, inject, input, output, signal } from '@angular/core';
import { MantelModel } from '../../../models/mateleria.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-form-manteleria',
  imports: [CommonModule, ReactiveFormsModule, PanelModule, ButtonModule],
  templateUrl: './form-manteleria.component.html',
  styleUrls: ['./form-manteleria.component.css']
})
export class FormMAnteleriaComponent {


  salir = output<boolean>();
  data = input<MantelModel | null>();
  fb = inject(FormBuilder);

  datosFormGroup = this.fb.group({
    nombre: [this.data()?.nombre ?? '', [Validators.required, Validators.minLength(2)]],
    color: [this.data()?.color ?? '', [Validators.required, Validators.minLength(2)]],
    precio: [this.data()?.precio ?? '', [Validators.required]],
  });

  ngOnInit() {
    this.datosFormGroup.setValue({
      nombre: this.data()?.nombre ?? '',
      color: this.data()?.color ?? '',
      precio: this.data()?.precio ?? '',
    });
  }

  error = signal<string>('');
  editando = computed(() => !!this.data()?.nombre);

  dbFire = inject(FirebaseService);

  enviar() {
    this.guardar();
  }

  async guardar() {
    Object.keys(this.datosFormGroup.controls).forEach(key => {
      this.datosFormGroup.get(key)?.markAsTouched();
    });

    if (this.datosFormGroup.invalid) {
      this.error.set('Corregir los errores');
      return;
    }

    const data_: MantelModel = {
      nombre: this.datosFormGroup.value.nombre!,
      color: this.datosFormGroup.value.color!,
      precio: this.datosFormGroup.value.precio!,
    };

    try {
      if (this.editando()) {
        await this.dbFire.edit(PATHFireBase.Manteleria, this.data()?.nombre ?? '', data_);
      } else {
        const uid = uuidv4();
        await this.dbFire.add(PATHFireBase.Manteleria, uid, data_);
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
    const control = this.datosFormGroup.get(field);
    if (!control?.errors) return '';
    if (control.errors['required']) return 'Este campo es obligatorio';
    if (control.errors['minlength']) return 'Este campo debe tener un mínimo de ' + control.errors['minlength'].requiredLength;
    return '';
  }

}
