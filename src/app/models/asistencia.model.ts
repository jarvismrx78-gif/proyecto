export interface AsistenciaModel {
  id?: string;
  boletoId: string; // relaciona con la venta de boleto
  nombre: string;
  fecha: string;
  hora: string;
  confirmado: boolean; // true si se registró la entrada
}
