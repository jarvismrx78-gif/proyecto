export interface BoletoModel {
  id?: string;
  eventoId: string;
  comprador: string;
  cantidad: number;
  fechaCompra: string;
  qr?: string; // QR hay que generar nose como 
}
