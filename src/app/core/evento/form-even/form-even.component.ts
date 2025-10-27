import { Component, computed, inject, input, output, signal } from '@angular/core';
import { EventoModel } from '../../../models/evento.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import { CommonModule } from '@angular/common';
import { PanelModule } from 'primeng/panel';
import { ButtonModule } from 'primeng/button';
@Component({
  selector: 'app-form-even',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PanelModule, ButtonModule],
  templateUrl: './form-even.component.html',
  styleUrls: ['./form-even.component.css']
})
export class FormEvenComponent {

  salir = output<boolean>();
  data = input<EventoModel | null>();
  fb = inject(FormBuilder);

  datosFormGroup = this.fb.group({
    nombreEvento: [this.data()?.nombreEvento ?? '', [Validators.required, Validators.minLength(3)]],
    nombreSalon: [this.data()?.nombreSalon ?? '', [Validators.required, Validators.minLength(3)]],
    descripcion: [this.data()?.descripcion ?? '', [Validators.required, Validators.minLength(3)]],
  });

  ngOnInit() {
    this.datosFormGroup.setValue({
      nombreEvento: this.data()?.nombreEvento ?? '',
      nombreSalon: this.data()?.nombreSalon ?? '',
      descripcion: this.data()?.descripcion ?? '',
    });
  }

  error = signal<string>('');
  editando = computed(() => !!this.data()?.nombreEvento);

  dbFire = inject(FirebaseService);

  enviar() { this.guardar(); }

  async guardar() {
    Object.keys(this.datosFormGroup.controls).forEach(key => {
      this.datosFormGroup.get(key)?.markAsTouched();
    });

    if (this.datosFormGroup.invalid) {
      this.error.set('Corregir los errores');
      return;
    }

    const data_: EventoModel = {
      nombreEvento: this.datosFormGroup.value.nombreEvento!,
      nombreSalon: this.datosFormGroup.value.nombreSalon!,
      descripcion: this.datosFormGroup.value.descripcion!,
    };

    try {
      if (this.editando()) {
        await this.dbFire.edit(PATHFireBase.Evento, this.data()?.nombreEvento ?? '', data_);
      } else {
        const uid = uuidv4();
        await this.dbFire.add(PATHFireBase.Evento, uid, data_);
      }
      this.salir.emit(true);
    } catch (e: any) {
      this.error.set('No se pudo guardar. ' + (e?.message || ''));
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
    if (control.errors['minlength']) return 'Este campo debe tener un mínimo de ' + control.errors['minlength'].requiredLength;
    return '';
  }
}
