import { Component,  computed, inject, signal, effect  } from '@angular/core';
import { FormdevComponent } from "./formdev/formdev.component";

import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DataViewModule } from 'primeng/dataview';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DevolucionModel } from '../../models/decolucion.model';

@Component({
  selector: 'app-devolucion',
  imports: [FormdevComponent, ButtonModule, CardModule, DataViewModule, ConfirmDialogModule, ToastModule],
  providers: [ConfirmationService, MessageService],
  templateUrl: './devolucion.component.html',
  styleUrls: ['./devolucion.component.css']
})
export class DevolucionComponent {

  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Devolucion;

  error = signal<string|undefined>('');
  page = signal(1);
  pageSize = 5;

  devolucionesResource = this.fireDb.createResource(this.path);
  devoluciones = computed(() => this.devolucionesResource.value()?.data || []);

  totalPages = computed(() => Math.ceil(this.devoluciones().length / this.pageSize));
  paginasArray = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));
  devolucionesPaginadas = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.devoluciones().slice(start, start + this.pageSize);
  });

  modal = signal<boolean>(false);
  itemSelect = signal<DevolucionModel | undefined>(undefined);
  idSelect = '';

  confirmationService = inject(ConfirmationService);
  messageService = inject(MessageService);

  constructor() {
    effect(() => this.error.set(this.devolucionesResource.value()?.error));
  }

  onAdd() {
    this.itemSelect.set(undefined);
    this.modal.set(true);
  }

  onEditar(devolucion: DevolucionModel) {
    this.itemSelect.set(devolucion);
    this.modal.set(true);
  }

  onClose() {
    this.modal.set(false);
  }

  goToPage(p: number) { this.page.set(p); }
  nextPage() { if (this.page() < this.totalPages()) this.page.update(v => v + 1); }
  prevPage() { if (this.page() > 1) this.page.update(v => v - 1); }

  onEliminar(event: Event, id: string) {
    this.idSelect = id;
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: '¿Estás seguro de eliminar esta devolución?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: { label: 'Sí', severity: 'danger' },
      rejectButtonProps: { label: 'No', severity: 'secondary', outlined: true },
      accept: async () => {
        await this.fireDb.delete(this.path, this.idSelect);
        this.messageService.add({ severity: 'success', summary: 'Eliminado', detail: 'Devolución eliminada correctamente' });
      }
    });
  }
}
