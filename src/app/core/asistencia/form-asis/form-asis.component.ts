import { CommonModule } from '@angular/common';
import { Component,inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { AsistenciaModel } from '../../../models/asistencia.model';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';

@Component({
  selector: 'app-form-asis',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PanelModule, ButtonModule],
  templateUrl: './form-asis.component.html',
  styleUrls: ['./form-asis.component.css']
})
export class FormAsisComponent {

  salir = output<boolean>();
  data = input<AsistenciaModel | null>();
  fb = inject(FormBuilder);
  dbFire = inject(FirebaseService);
  error = signal<string>('');

  datosFormGroup = this.fb.group({
    boletoId: [this.data()?.boletoId ?? '', Validators.required],
    nombre: [this.data()?.nombre ?? '', Validators.required],
    fecha: [this.data()?.fecha ?? '', Validators.required],
    hora: [this.data()?.hora ?? '', Validators.required],
    confirmado: [this.data()?.confirmado ?? false, Validators.required]
  });

  editando = signal<boolean>(!!this.data()?.id);

  async guardar() {
    Object.keys(this.datosFormGroup.controls).forEach(k=>this.datosFormGroup.get(k)?.markAsTouched());
    if(this.datosFormGroup.invalid){ this.error.set('Corrige los errores'); return; }

  const data_: AsistenciaModel = this.datosFormGroup.value as unknown as AsistenciaModel;

    try{
      if(!this.editando()){
        const id = uuidv4();
        data_.id = id;
        await this.dbFire.add(PATHFireBase.Asistencias, id, data_);
      } else {
        await this.dbFire.edit(PATHFireBase.Asistencias, this.data()?.id??'', data_);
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
