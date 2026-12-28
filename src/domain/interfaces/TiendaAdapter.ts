import { Producto, NombreTienda } from '../models/Producto';
import { SucursalOaxaca } from '../models/Sucursal';

export interface TiendaAdapter {
    readonly nombreTienda: NombreTienda;
    buscarProductos(termino: string, sucursal: SucursalOaxaca): Promise<Producto[]>;
    obtenerOfertas(sucursal: SucursalOaxaca): Promise<Producto[]>;
}