import { Component,inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { DevolucionModel } from '../../../models/decolucion.model';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
@Component({
  selector: 'app-formdev',
  standalone: true,
  imports: [ReactiveFormsModule, PanelModule, ButtonModule],
  templateUrl: './formdev.component.html',
  styleUrls: ['./formdev.component.css']
})
export class FormdevComponent {

  salir = output<boolean>();
  data = input<DevolucionModel | null>();
  fb = inject(FormBuilder);
  dbFire = inject(FirebaseService);
  error = signal<string>('');

  datosFormGroup = this.fb.group({
    salon: [this.data()?.salon ?? '', Validators.required],
    agente: [this.data()?.agente ?? '', Validators.required],
    fechaDevolucion: [this.data()?.fechaDevolucion ?? '', Validators.required],
    estado: [this.data()?.estado ?? 'pendiente', Validators.required],
    observaciones: [this.data()?.observaciones ?? '']
  });

  editando = signal<boolean>(!!this.data()?.id);

  async guardar() {
    Object.keys(this.datosFormGroup.controls).forEach(k => this.datosFormGroup.get(k)?.markAsTouched());
    if(this.datosFormGroup.invalid){ this.error.set('Corrige los errores'); return; }

    const formValue = this.datosFormGroup.value;
    const data_: DevolucionModel = {
      salon: formValue.salon ?? '',
      agente: formValue.agente ?? '',
      fechaDevolucion: formValue.fechaDevolucion ?? '',
      estado: formValue.estado ?? 'pendiente',
      observaciones: formValue.observaciones ?? ''
    };

    try {
      if(!this.editando()){
        const id = uuidv4();
        data_.id = id;
        await this.dbFire.add(PATHFireBase.Devolucion, id, data_);
      } else {
        await this.dbFire.edit(PATHFireBase.Devolucion, this.data()?.id??'', data_);
      }
      this.salir.emit(true);
    } catch(e:any){
      this.error.set('Error guardando: '+(e.message||''));
    }
  }

  onSalir(){ this.salir.emit(true); }
  hasError(field:string){ const c=this.datosFormGroup.get(field); return !!(c && c.invalid && c.touched); }
  getErrorMessage(field:string){ const c=this.datosFormGroup.get(field); if(!c?.errors) return ''; if(c.errors['required']) return 'Campo obligatorio'; return ''; }

}
