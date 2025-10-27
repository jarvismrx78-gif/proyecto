import { Routes } from '@angular/router';
import { CrudComponent } from './core/crud/crud.component';
import { UserComponent } from './core/user/user.component';
import { MuebleComponent } from './core/mueble/mueble.component';
import { EventoComponent } from './core/evento/evento.component';
import { ManteleriaComponent } from './core/manteleria/manteleria.component';
import { AgenteComponent } from './core/salon/agente.component';
import { PublicidadComponent } from './core/publicidad/publicidad.component';
import { DevolucionComponent } from './core/devolucion/devolucion.component';
import { BoletoComponent } from './core/boleto/boleto.component';
import { AsistenciaComponent } from './core/asistencia/asistencia.component';

export const routes: Routes = [
  { path: 'crud', component: CrudComponent },
  { path: 'usuarios', component: UserComponent },
  { path: 'muebles', component: MuebleComponent },
  { path: 'eventos', component: EventoComponent },
  { path: 'manteles', component: ManteleriaComponent },
  { path: 'salones', component: AgenteComponent }, // desde aqui si en inge revisa y si no logramos cirregir bloquear
  { path: 'publicidad', component:  PublicidadComponent},
  { path: 'devolucion', component:  DevolucionComponent},
  { path: 'boleto', component:  BoletoComponent},
  { path: 'asistencia', component: AsistenciaComponent  },
  { path: '', pathMatch: 'full', redirectTo: 'crud' },
  { path: '**', redirectTo: 'crud' }
];
