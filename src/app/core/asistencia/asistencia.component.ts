import { Component,computed, inject, signal, effect } from '@angular/core';
import { DialogComponent } from '../../share/dialog/dialog.component';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DataViewModule } from 'primeng/dataview';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { AsistenciaModel } from '../../models/asistencia.model';
import { FormAsisComponent } from "./form-asis/form-asis.component";

@Component({
  selector: 'app-asistencia',
  imports: [ButtonModule, CardModule, DataViewModule, ConfirmDialogModule, ToastModule, FormAsisComponent],
  providers: [ConfirmationService, MessageService],
  templateUrl: './asistencia.component.html',
  styleUrls: ['./asistencia.component.css']
})
export class AsistenciaComponent {
  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Asistencias;

  error = signal<string|undefined>('');
  page = signal(1);
  pageSize = 5;

  asistenciasResource = this.fireDb.createResource(this.path);
  asistencias = computed(() => this.asistenciasResource.value()?.data || []);

  totalPages = computed(() => Math.ceil(this.asistencias().length / this.pageSize));
  paginasArray = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));
  asistenciasPaginadas = computed(() => {
    const start = (this.page()-1)*this.pageSize;
    return this.asistencias().slice(start, start+this.pageSize);
  });

  modal = signal<boolean>(false);
  itemSelect = signal<AsistenciaModel|undefined>(undefined);

  confirmationService = inject(ConfirmationService);
  messageService = inject(MessageService);

  constructor() {
    effect(() => this.error.set(this.asistenciasResource.value()?.error));
  }

  onAdd() { this.itemSelect.set(undefined); this.modal.set(true); }
  onEditar(asistencia: AsistenciaModel) { this.itemSelect.set(asistencia); this.modal.set(true); }
  onClose() { this.modal.set(false); }

  goToPage(p:number){ this.page.set(p); }
  nextPage(){ 
    if(this.page()<this.totalPages()) this.page.update(v=>v+1);
   }
  prevPage(){ 
    if(this.page()>1) this.page.update(v=>v-1); 
  
  }
}

