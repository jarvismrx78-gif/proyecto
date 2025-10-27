import { CommonModule } from '@angular/common';
import { Component,inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { BoletoModel } from '../../../models/boleto.model';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import QRCode from 'qrcode';
@Component({
  selector: 'app-from-bole',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PanelModule, ButtonModule],
  templateUrl: './from-bole.component.html',
  styleUrls: ['./from-bole.component.css']
})
export class FromBoleComponent {
  salir = output<boolean>();
  data = input<BoletoModel | null>();
  fb = inject(FormBuilder);
  dbFire = inject(FirebaseService);
  error = signal<string>('');

  datosFormGroup = this.fb.group({
    eventoId: [this.data()?.eventoId ?? '', Validators.required],
    comprador: [this.data()?.comprador ?? '', Validators.required],
    cantidad: [this.data()?.cantidad ?? 1, [Validators.required, Validators.min(1)]],
    fechaCompra: [this.data()?.fechaCompra ?? '', Validators.required]
  });

  editando = signal<boolean>(!!this.data()?.id);

  async guardar() {
    Object.keys(this.datosFormGroup.controls).forEach(k=>this.datosFormGroup.get(k)?.markAsTouched());
    if(this.datosFormGroup.invalid){ this.error.set('Corrige los errores'); return; }

  const data_: BoletoModel = this.datosFormGroup.value as unknown as BoletoModel;

    try{
      // Generar QR solo si es nuevo
      if(!this.editando()){
        const id = uuidv4();
        data_.id = id;
        data_.qr = await QRCode.toDataURL(id);
        await this.dbFire.add(PATHFireBase.Boletos, id, data_);
      } else {
        await this.dbFire.edit(PATHFireBase.Boletos, this.data()?.id??'', data_);
      }
      this.salir.emit(true);
    } catch(e:any){
      this.error.set('Error guardando: '+(e.message||''));
    }
  }

  onSalir(){ this.salir.emit(true); }
  hasError(field:string){ const c=this.datosFormGroup.get(field); return !!(c && c.invalid && c.touched); }
  getErrorMessage(field:string){ const c=this.datosFormGroup.get(field); if(!c?.errors) return ''; if(c.errors['required']) return 'Campo obligatorio'; if(c.errors['min']) return 'Valor mínimo '+c.errors['min'].min; return ''; }
}
