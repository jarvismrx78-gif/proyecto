import { Component, computed, effect, inject, signal } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { SalonModel } from '../../models/salon.model';
import { DialogComponent } from "../../share/dialog/dialog.component";
import { FormAgeComponent } from './form-age/form-age.component';

@Component({
  selector: 'app-agente',
  imports: [FormAgeComponent, DialogComponent],
  templateUrl: './agente.component.html',
  styleUrls: ['./agente.component.css']
})
export class AgenteComponent {


  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Salones;

  error = signal<string | undefined>('');
  filtro = signal<string>('');
  page = signal(1);
  pageSize = 4;

  salonesResource = this.fireDb.createResource(this.path);
  salones = computed(() => this.salonesResource.value()?.data || []);

  // 🔍 Método de búsqueda
  salonesFiltrados = computed(() => {
    const texto = (this.filtro() || '').toLowerCase();
    return (this.salones() || []).filter((s: SalonModel) => {
      if (!s) return false;
      const nombre = (s.nombre || '').toLowerCase();
      const descripcion = (s.descripcion || '').toLowerCase();
      const celular = (s.celular || '').toLowerCase();
      const imagen = (s.imagen || '').toLowerCase();

      return nombre.includes(texto)
        || descripcion.includes(texto)
        || celular.includes(texto)
        || imagen.includes(texto);
    });
  });

  //  Paginación
  totalPages = computed(() => Math.ceil(this.salonesFiltrados().length / this.pageSize));
  paginasArray = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

  salonesPaginados = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.salonesFiltrados().slice(start, start + this.pageSize);
  });

  modal = signal<boolean>(false);
  idSelect = '';

  confirmationService = inject(ConfirmationService);
  messageService = inject(MessageService);

  formVisible = false;
  dialogVisible = false;
  itemSelect = signal<any>(null);

  constructor() {
    effect(() => this.error.set(this.salonesResource.value()?.error));
  }

  // Agregar
  onAdd() {
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(null);
    this.modal.set(true);
  }

  // Cerrar modal
  onClose() { this.modal.set(false); }

  //  Buscar
  onBuscar(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.filtro.set(value);
    this.page.set(1);
  }

  // Navegación de páginas
  goToPage(p: number) { this.page.set(p); }
  nextPage() { if (this.page() < this.totalPages()) this.page.update(v => v + 1); }
  prevPage() { if (this.page() > 1) this.page.update(v => v - 1); }

  //  Eliminar
  onEliminar(event: Event, id: string) {
    this.idSelect = id;
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: '¿Estás seguro de borrar este salón?',
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: { label: 'Borrar' },
      rejectButtonProps: { label: 'Cancelar', severity: 'secondary', outlined: true },
      accept: () => {
        this.fireDb.delete(this.path, this.idSelect);
        this.messageService.add({
          severity: 'info',
          summary: 'Confirmado',
          detail: 'Se eliminó correctamente el salón'
        });
      },
    });
  }

  // Confirmación (usada por DialogComponent si la usas)
  confirmacion(confirm: boolean) {
    if (confirm) {
      this.fireDb.delete(this.path, this.idSelect);
    }
    this.onClose();
  }

  
  // Editar
  onEditar(salon: SalonModel) {
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(salon);
    this.modal.set(true);
  }
}
