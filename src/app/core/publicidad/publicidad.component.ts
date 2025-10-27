import { Component,computed, inject, signal, effect } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { PublicidadModel } from '../../models/publicidad.model';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogComponent } from '../../share/dialog/dialog.component';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DataViewModule } from 'primeng/dataview';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { FormPubliComponent } from "./form-publi/form-publi.component";
@Component({
  selector: 'app-publicidad',
  imports: [ButtonModule, CardModule, DataViewModule, ConfirmDialogModule, ToastModule, FormPubliComponent],
  providers: [ConfirmationService, MessageService],
  templateUrl: './publicidad.component.html',
  styleUrls: ['./publicidad.component.css']
})
export class PublicidadComponent {

  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Publicidad;

  error = signal<string|undefined>('');
  filtro = signal<string>('');
  page = signal(1);
  pageSize = 4;

  publicidadResource = this.fireDb.createResource(this.path);
  publicidades = computed(() => this.publicidadResource.value()?.data || []);

  publicidadesFiltradas = computed(() => {
    const texto = (this.filtro() || '').toLowerCase();
    return (this.publicidades() || []).filter((p: PublicidadModel) => {
      if(!p) return false;
      return p.salon.toLowerCase().includes(texto) || p.descripcion.toLowerCase().includes(texto);
    });
  });

  totalPages = computed(() => Math.ceil(this.publicidadesFiltradas().length / this.pageSize));
  paginasArray = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));
  publicidadesPaginadas = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.publicidadesFiltradas().slice(start, start + this.pageSize);
  });

  modal = signal<boolean>(false);
  idSelect = '';
  itemSelect = signal<PublicidadModel | undefined>(undefined);

  confirmationService = inject(ConfirmationService);
  messageService = inject(MessageService);

  constructor() {
    effect(() => this.error.set(this.publicidadResource.value()?.error));
  }

  onAdd() { 
    this.itemSelect.set(undefined);
    this.modal.set(true);
  }

  onClose() { this.modal.set(false); }

  onBuscar(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.filtro.set(value);
    this.page.set(1);
  }

  goToPage(p: number) { this.page.set(p); }
  nextPage() { if (this.page() < this.totalPages()) this.page.update(v => v + 1); }
  prevPage() { if (this.page() > 1) this.page.update(v => v - 1); }

  onEliminar(event: Event, id: string) {
    this.idSelect = id;
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: '¿Estás seguro de borrar esta publicidad?',
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.fireDb.delete(this.path, this.idSelect);
        this.messageService.add({ severity: 'info', summary: 'Confirmado', detail: 'Publicidad eliminada' });
      }
    });
  }

  onEditar(publicidad: PublicidadModel) {
    this.itemSelect.set(publicidad);
    this.modal.set(true);
  }
}
