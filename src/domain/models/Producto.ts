export type NombreTienda = 'Chedraui' | 'Soriana' | 'Bodega Aurrera' | 'Walmart';

export interface Producto {
  id: string;
  nombre: string;
  marca: string;
  tienda: NombreTienda;
  sucursales: string[];
  precioRegular: number;
  precioActual: number;
  porcentajeDescuento: number;
  esOferta: boolean;
  disponible: boolean;
  imagenUrl: string;
  productoUrl: string;
}