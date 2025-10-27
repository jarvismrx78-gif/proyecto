import { Component, computed, inject, signal, effect  } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { BoletoModel } from '../../models/boleto.model';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DataViewModule } from 'primeng/dataview';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DialogComponent } from '../../share/dialog/dialog.component';
import { FromBoleComponent } from "./from-bole/from-bole.component";

@Component({
  selector: 'app-boleto',
  imports: [ButtonModule, CardModule, DataViewModule, ConfirmDialogModule, ToastModule, FromBoleComponent],
  providers: [ConfirmationService, MessageService],
  templateUrl: './boleto.component.html',
  styleUrls: ['./boleto.component.css']
})
export class BoletoComponent {
  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Boletos;

  error = signal<string|undefined>('');
  filtro = signal<string>('');
  page = signal(1);
  pageSize = 5;

  boletosResource = this.fireDb.createResource(this.path);
  boletos = computed(() => this.boletosResource.value()?.data || []);
  boletosFiltrados = computed(() => {
    const txt = (this.filtro()||'').toLowerCase();
        return (this.boletos()||[]).filter((b: BoletoModel) => b.comprador.toLowerCase().includes(txt));
  });

  totalPages = computed(() => Math.ceil(this.boletosFiltrados().length / this.pageSize));
  paginasArray = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));
  boletosPaginados = computed(() => {
    const start = (this.page()-1)*this.pageSize;
    return this.boletosFiltrados().slice(start, start+this.pageSize);
  });

  modal = signal<boolean>(false);
  itemSelect = signal<BoletoModel|undefined>(undefined);
  idSelect = '';

  confirmationService = inject(ConfirmationService);
  messageService = inject(MessageService);

  constructor() {
    effect(() => this.error.set(this.boletosResource.value()?.error));
  }

  onAdd() { this.itemSelect.set(undefined); this.modal.set(true); }
  onEditar(boleto: BoletoModel) { this.itemSelect.set(boleto); this.modal.set(true); }
  onClose() { this.modal.set(false); }

  onBuscar(e: Event) { this.filtro.set((e.target as HTMLInputElement).value); this.page.set(1); }
  goToPage(p: number) { this.page.set(p); }
  nextPage() { if(this.page()<this.totalPages()) this.page.update(v=>v+1); }
  prevPage() { if(this.page()>1) this.page.update(v=>v-1); }

  onEliminar(e: Event, id:string){
    this.idSelect = id;
    this.confirmationService.confirm({
      target: e.target as EventTarget,
      message: '¿Deseas eliminar este boleto?',
      accept: () => {
        this.fireDb.delete(this.path, this.idSelect);
        this.messageService.add({ severity:'info', summary:'Confirmado', detail:'Boleto eliminado' });
      }
    });
  }
}
