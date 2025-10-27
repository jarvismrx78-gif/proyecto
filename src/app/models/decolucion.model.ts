export interface DevolucionModel {
  id?: string;
  salon: string;
  agente: string;
  fechaDevolucion: string;
  estado: 'pendiente' | 'devuelto';
  observaciones?: string;
}
