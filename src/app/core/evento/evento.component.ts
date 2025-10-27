import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormEvenComponent } from "./form-even/form-even.component";
import { DialogComponent } from "../../share/dialog/dialog.component";
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { EventoModel } from '../../models/evento.model';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DataViewModule } from 'primeng/dataview';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-evento',
  imports: [FormEvenComponent, DialogComponent,ButtonModule,DataViewModule,CardModule,ConfirmDialogModule,ToastModule],
  templateUrl: './evento.component.html',
  styleUrls: ['./evento.component.css']
})
export class EventoComponent {

  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Evento;

  error = signal<string|undefined>('');
  filtro = signal<string>('');
  page = signal(1);
  pageSize = 4;

  eventosResource = this.fireDb.createResource(this.path);
  eventos = computed(() => this.eventosResource.value()?.data || []);

  eventosFiltrados = computed(() => {
    const texto = this.filtro() || '';
    return (this.eventos() || []).filter((e: EventoModel & { id: string }) => {
      if (!e) return false;
      return e.nombreEvento.includes(texto) || e.nombreSalon.includes(texto) || e.descripcion.includes(texto);
    });
  });

  totalPages = computed(() => Math.ceil(this.eventosFiltrados().length / this.pageSize));
  paginasArray = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

  eventosPaginados = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.eventosFiltrados().slice(start, start + this.pageSize);
  });

  modal = signal<boolean>(false);
  idSelect = '';

  constructor() {
    effect(() => this.error.set(this.eventosResource.value()?.error));
  }

  confirmationService = inject(ConfirmationService);
  messageService = inject(MessageService);

  onAdd() {
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(null);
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
      message: '¿Estás seguro de borrar?',
      header: 'Confirmar',
      closable: true,
      closeOnEscape: true,
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: { label: 'Cancelar', severity: 'secondary', outlined: true },
      acceptButtonProps: { label: 'Borrar' },
      accept: () => {
        this.fireDb.delete(this.path, this.idSelect);
        this.messageService.add({ severity: 'info', summary: 'Confirmado', detail: 'Se eliminó correctamente' });
      }
    });
  }

  confirmacion(confirm: boolean) {
    if (confirm) {
      this.fireDb.delete(this.path, this.idSelect);
      this.messageService.add({ severity: 'info', summary: 'Confirmado', detail: 'Se eliminó correctamente' });
    }
    this.onClose();
  }

  formVisible = false;
  dialogVisible = false;
  itemSelect = signal<EventoModel | null>(null);

  onEditar(e: EventoModel & { id: string }) {
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(e);
    this.modal.set(true);
  }
}
