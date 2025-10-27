import { Component, computed, inject, signal, effect } from '@angular/core';
import { FirebaseService, PATHFireBase } from '../../services/firebase.service';
import { UsuarioModel } from '../../models/usuario.model';

import { ButtonModule } from 'primeng/button';
import { DataViewModule } from 'primeng/dataview';
import { Tag } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-crud',
  imports: [ButtonModule, DataViewModule, CardModule, ConfirmDialogModule, ToastModule, RouterLink],
  templateUrl: './crud.component.html',
  styleUrls: ['./crud.component.css']
})
export class CrudComponent {
 private router = inject(Router); 
 
 navegar(opcion: string) {
    switch (opcion) {
      case 'usuarios':
        this.router.navigate(['/usuarios']);
        break;
      case 'muebles':
        this.router.navigate(['/muebles']);
        break;
      case 'eventos':
        this.router.navigate(['/eventos']);
        break;
      case 'manteles':
        this.router.navigate(['/manteles']);
        break;
      case 'publicidad':
        this.router.navigate(['/publicidad']);
        break;
      case 'devolucion':
        this.router.navigate(['/devolucion']);
        break;
      case 'boleto':
        this.router.navigate(['/boleto']);
        break;
      case 'asistencia':
        this.router.navigate(['/asistencia']);
        break;
      case 'salones':
        this.router.navigate(['/salones']);
        break;
      case 'logout':
        this.router.navigate(['/logout']);
        break;
      default:
        console.warn('Ruta no encontrada:', opcion);
        break;
    }
  }

}

