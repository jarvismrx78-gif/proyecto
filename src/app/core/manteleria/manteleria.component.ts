import { Component, computed, effect, inject, signal } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { MantelModel } from '../../models/mateleria.model';
import { ConfirmationService, MessageService } from 'primeng/api';
import { FormMAnteleriaComponent } from "./form-manteleria/form-manteleria.component";
import { DialogComponent } from "../../share/dialog/dialog.component";
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CardModule } from 'primeng/card';
import { DataViewModule } from 'primeng/dataview';
import { ButtonModule } from 'primeng/button';
import { FormCrudComponent } from '../crud/form-crud/form-crud.component';

@Component({
  selector: 'app-manteleria',
  imports: [FormMAnteleriaComponent, DialogComponent, ButtonModule,DataViewModule,CardModule,ConfirmDialogModule,ToastModule],
  templateUrl: './manteleria.component.html',
  styleUrls: ['./manteleria.component.css']
})
export class ManteleriaComponent {

  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Manteleria;

  error = signal<string|undefined>('');
  filtro = signal<string>('');
  page = signal(1);
  pageSize = 4;

  mantelesResource = this.fireDb.createResource(this.path);
  manteles = computed(() => this.mantelesResource.value()?.data || []);

  mantelesFiltrados = computed(() => {
    const texto = this.filtro() || '';
    return (this.manteles() || []).filter((m: MantelModel & { id: string }) => {
      if (!m) return false;
      return m.nombre.includes(texto) || m.color.includes(texto) || m.precio.includes(texto);
    });
  });

  totalPages = computed(() => Math.ceil(this.mantelesFiltrados().length / this.pageSize));
  paginasArray = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

  mantelesPaginados = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.mantelesFiltrados().slice(start, start + this.pageSize);
  });

  modal = signal<boolean>(false);
  idSelect = '';

  constructor() {
    effect(() => this.error.set(this.mantelesResource.value()?.error));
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

  formVisible = false;
  dialogVisible = false;
  itemSelect = signal<MantelModel | null>(null);

  onEditar(m: MantelModel & { id: string }) {
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(m);
    this.modal.set(true);
  }

  confirmacion(confirm:boolean){
    if(confirm){
      this.fireDb.delete(this.path,this.idSelect);
    }
    this.onClose();
  }
}
