import { Component } from '@angular/core';
import { computed, inject, signal, effect } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { UsuarioModel } from '../../models/usuario.model';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CardModule } from 'primeng/card';
import { DataViewModule } from 'primeng/dataview';
import { ButtonModule } from 'primeng/button';
import { DialogComponent } from '../../share/dialog/dialog.component';
import { FormUserComponent } from './form-user/form-user.component';

@Component({
  selector: 'app-user',
  imports: [FormUserComponent,
    DialogComponent,ButtonModule,DataViewModule,CardModule,ConfirmDialogModule,ToastModule],
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css']
})
export class UserComponent {
  

  private fireDb = inject(FirebaseService);
  private path = PATHFireBase.Usuarios;

  error = signal<string|undefined>('');
  filtro = signal<string>('');
  page = signal(1);
  pageSize = 4;

  usuariosResource = this.fireDb.createResource(this.path);
  usuarios = computed(() => this.usuariosResource.value()?.data || []);

  //Metodo para buscar 
  usuariosFiltrados = computed(() => {
    const texto = (this.filtro() || '');
    return (this.usuarios() || []).filter((u: UsuarioModel) => {
      if (!u) return false;
      const nombre = (u.name || '');
      const correo = (u.email || '');
      const tipo = (u.tipoUsuario || '');
      const username = (u.username || '');
      const password = (u.password || '');

      return nombre.includes(texto)
        || correo.includes(texto)
        || tipo.includes(texto)
        || username.includes(texto)
        || password.includes(texto);
    });
  });

// para paginar 
  totalPages = computed(() => Math.ceil(this.usuariosFiltrados().length / this.pageSize));
  paginasArray = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

 
  usuariosPaginados = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.usuariosFiltrados().slice(start, start + this.pageSize);
  });

  modal = signal<boolean>(false);
  idSelect= '';
  constructor() {
    effect(() => this.error.set(this.usuariosResource.value()?.error));
  }
confirmationService = inject(ConfirmationService);
messageService = inject(MessageService)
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

  onEliminar(event:Event, id:string){
    this.idSelect = <any>id;
     this.confirmationService.confirm({
            target: event.target as EventTarget,
            message: 'Estas segurro de borrar?',
            header: 'cormfirma',
            closable: true,
            closeOnEscape: true,
            icon: 'pi pi-exclamation-triangle',
            rejectButtonProps: {
                label: 'Cancel',
                severity: 'secondary',
                outlined: true,
            },
            acceptButtonProps: {
                label: 'Borrar',
            },
            accept: () => {
               this.fireDb.delete(this.path,this.idSelect);
                this.messageService.add({ severity: 'info', summary: 'Confirmed', detail: 'Se elimino correctamente' });
            },
            reject: () => {
              /*
                this.messageService.add({
                    severity: 'error',
                    summary: 'Rejected',
                    detail: 'You have rejected',
                    life: 3000,
                });*/
            },
        });
    //this.formVisible = false;
    //this.dialogVisible = true;
    //this.modal.set(true);
    this.idSelect= id;

  }
  formVisible = false;
  dialogVisible = false;
  
  confirmacion(confirm:boolean){
    if(confirm){
      this.fireDb.delete(this.path,this.idSelect);
    }
    this.onClose();
  }
  itemSelect = signal<any>(null);
   onEditar(user:UsuarioModel) { 
    this.formVisible = true;
    this.dialogVisible = false;
    this.itemSelect.set(user);
    this.modal.set(true); }
}
