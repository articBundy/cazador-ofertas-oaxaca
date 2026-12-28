import { TiendaAdapter } from '@/domain/interfaces/TiendaAdapter';
import { Producto } from '@/domain/models/Producto';
import { SucursalOaxaca } from '@/domain/models/Sucursal';
import { mapearProductoChedraui } from './chedrauiMapper';

export class ChedrauiAdapter implements TiendaAdapter {
  readonly nombreTienda = 'Chedraui' as const;

  private readonly headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json',
  };

  async buscarProductos(termino: string, sucursal: SucursalOaxaca): Promise<Producto[]> {
    try {
      const hostEmpathy = ['https://api', 'empathy', 'co'].join('.');
      const urlEmpathy = `${hostEmpathy}/search/v1/query/chedraui/search?internal=true&query=${encodeURIComponent(termino)}&instance=chedraui&lang=es-MX&scope=desktop&store=store.home&sellerId=${sucursal.identificadorInterno}&rows=24`;

      const resEmpathy = await fetch(urlEmpathy, { headers: this.headers });
      const dataEmpathy = await resEmpathy.json();
      
      // console.log('--- LLAVES EMPATHY ---', Object.keys(dataEmpathy || {}));
      const items = dataEmpathy?.catalog?.content || dataEmpathy?.results || [];

      const skuIds: string[] = items
        .map((item: any) => item.id || item.skuId || item.productId)
        .filter(Boolean);

      if (skuIds.length === 0) return [];

      const filtroSkus = skuIds.map((id) => `skuId:${id}`).join(',');
      const hostVtex = ['https://www', 'chedraui', 'com', 'mx'].join('.');
      const urlVtex = `${hostVtex}/api/catalog_system/pub/products/search?fq=${encodeURIComponent(filtroSkus)}&_from=0&_to=24`;

      const resVtex = await fetch(urlVtex, { headers: this.headers });
      const productosRaw = await resVtex.json();

      if (!Array.isArray(productosRaw)) return [];

      return productosRaw
        .map((raw) => mapearProductoChedraui(raw, sucursal))
        .filter((prod): prod is Producto => prod !== null && prod.disponible);
    } catch (error) {
      console.error('Error consultando Chedraui:', error);
      return [];
    }
  }

  async obtenerOfertas(sucursal: SucursalOaxaca): Promise<Producto[]> {
    const categoriasBase = ['despensa', 'lacteos', 'limpieza', 'aceite', 'atun'];
    const resultados = await Promise.all(
      categoriasBase.map((cat) => this.buscarProductos(cat, sucursal))
    );

    return resultados
      .flat()
      .filter((prod) => prod.esOferta)
      .sort((a, b) => b.porcentajeDescuento - a.porcentajeDescuento);
  }
}