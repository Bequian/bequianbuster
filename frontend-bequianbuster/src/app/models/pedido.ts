/** Línea de un pedido (PedidoResponse.Detalle de ms-videojuegos). */
export interface DetallePedido {
  idVideojuego: number;
  titulo: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

/** Pedido registrado en Oracle (PedidoResponse de ms-videojuegos). */
export interface Pedido {
  id: number;
  fecha: string;          // dd-MM-yyyy HH:mm
  usuario: string;
  total: number;
  nombre: string;
  direccion: string;
  comuna: string;
  telefono: string;
  detalles: DetallePedido[];
}