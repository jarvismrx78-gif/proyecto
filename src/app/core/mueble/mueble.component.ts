import { Component, computed, effect, inject, signal } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { MuebreModul } from '../../models/mueble.model';
import { ConfirmationService, MessageService } from 'primeng/api';
import { FormmuebleComponent } from "./formmueble/formmueble.component";
import { DialogComponent } from "../../share/dialog/dialog.component";

@Component({
  selector: 'app-mueble',
  imports: [FormmuebleComponent, DialogComponent],
  templateUrl: './mueble.component.html',
  styleUrls: ['./mueble.component.css']
})
export class MuebleComponent {

  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Muebles; // <-- Ruta para muebles

  error = signal<string | undefined>('');
  filtro = signal<string>('');
  page = signal(1);
  pageSize = 4;

  mueblesResource = this.fireDb.createResource(this.path);
  muebles = computed(() => this.mueblesResource.value()?.data || []);

  // Filtrar
  mueblesFiltrados = computed(() => {
    const texto = (this.filtro() || '').toLowerCase();
    return (this.muebles() || []).filter((m: MuebreModul) => {
      if (!m) return false;
      const material = (m.material || '').toLowerCase();
      const cantidad = (m.cantidad || '').toLowerCase();
      const precioU = (m.precioU || '').toLowerCase();
      return material.includes(texto) || cantidad.includes(texto) || precioU.includes(texto);
    });
  });

  // Paginación
  totalPages = computed(() => Math.ceil(this.mueblesFiltrados().length / this.pageSize));
  paginasArray = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

  mueblesPaginados = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.mueblesFiltrados().slice(start, start + this.pageSize);
  });

  modal = signal<boolean>(false);
  idSelect = '';
  formVisible = false;
  dialogVisible = false;
  itemSelect = signal<MuebreModul | null>(null);

  confirmationService = inject(ConfirmationService);
  messageService = inject(MessageService);

  constructor() {
    effect(() => this.error.set(this.mueblesResource.value()?.error));
  }

  onAdd() {
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(null);
    this.modal.set(true);
  }

  onClose() {
    this.modal.set(false);
  }

  onBuscar(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.filtro.set(value);
    this.page.set(1);
  }

  goToPage(p: number) {
    this.page.set(p);
  }
  nextPage() {
    if (this.page() < this.totalPages()) this.page.update(v => v + 1);
  }
  prevPage() {
    if (this.page() > 1) this.page.update(v => v - 1);
  }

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
    }
    this.onClose();
  }

  onEditar(mueble: MuebreModul) {
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(mueble);
    this.modal.set(true);
  }
}
