import { TiendaAdapter } from '@/domain/interfaces/TiendaAdapter';
import { Producto } from '@/domain/models/Producto';
import { SUCURSALES_OAXACA, SucursalOaxaca } from '@/domain/models/Sucursal';

export class BuscadorOfertasService {
  constructor(private readonly adaptadores: TiendaAdapter[]) { }

  private filtrarSucursales(tienda: string): SucursalOaxaca[] {
    return SUCURSALES_OAXACA.filter(
      (s) => !tienda || tienda === 'todas' || s.tienda === tienda
    );
  }

  private unificarPorSucursal(productos: Producto[]): Producto[] {
    const mapa = new Map<string, Producto>();

    for (const prod of productos) {
      const clave = `${prod.tienda}-${prod.id}`;
      const existente = mapa.get(clave);

      if (!existente) {
        mapa.set(clave, { ...prod, sucursales: [...prod.sucursales] });
      } else {
        for (const suc of prod.sucursales) {
          if (!existente.sucursales.includes(suc)) {
            existente.sucursales.push(suc);
          }
        }
        if (prod.precioActual < existente.precioActual) {
          existente.precioActual = prod.precioActual;
          existente.precioRegular = prod.precioRegular;
          existente.porcentajeDescuento = prod.porcentajeDescuento;
          existente.esOferta = prod.esOferta;
        }
      }
    }

    return Array.from(mapa.values());
  }

  async buscarEnTiendas(termino: string, tienda: string): Promise<Producto[]> {
    const sucursales = this.filtrarSucursales(tienda);

    const promesas = sucursales.map((sucursal) => {
      const adaptador = this.adaptadores.find((a) => a.nombreTienda === sucursal.tienda);
      return adaptador ? adaptador.buscarProductos(termino, sucursal) : Promise.resolve([]);
    });

    const resultados = await Promise.all(promesas);
    return this.unificarPorSucursal(resultados.flat()).sort(
      (a, b) => a.precioActual - b.precioActual
    );
  }

  async obtenerTableroOfertas(tienda: string): Promise<Producto[]> {
    const sucursales = this.filtrarSucursales(tienda);

    const promesas = sucursales.map((sucursal) => {
      const adaptador = this.adaptadores.find((a) => a.nombreTienda === sucursal.tienda);
      return adaptador ? adaptador.obtenerOfertas(sucursal) : Promise.resolve([]);
    });

    const resultados = await Promise.all(promesas);
    return this.unificarPorSucursal(resultados.flat()).sort(
      (a, b) => b.porcentajeDescuento - a.porcentajeDescuento
    );
  }
}