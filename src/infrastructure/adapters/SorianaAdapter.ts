import { TiendaAdapter } from '@/domain/interfaces/TiendaAdapter';
import { Producto } from '@/domain/models/Producto';
import { SucursalOaxaca } from '@/domain/models/Sucursal';
import { parsearHtmlSoriana } from './sorianaParser';

export class SorianaAdapter implements TiendaAdapter {
  readonly nombreTienda = 'Soriana' as const;

  private readonly baseUrl =
    ['https://www', 'soriana', 'com'].join('.') +
    '/on/demandware.store/Sites-Soriana-Site/default/Search-UpdateGrid';

  private async consultarGrid(params: string, sucursal: SucursalOaxaca): Promise<Producto[]> {
    try {
      const response = await fetch(`${this.baseUrl}?${params}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'es-MX,es;q=0.9,en;q=0.8',
          'Referer': 'https://soriana.com',
          'Sec-Ch-Ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
          'Sec-Ch-Ua-Platform': '"Windows"',
          'Sec-Fetch-Dest': 'empty',
          'Sec-Fetch-Mode': 'cors',
          'Sec-Fetch-Site': 'same-origin',
        },

      });

      const html = await response.text();
      console.log('--- HTML SORIANA (INICIO) ---', html.slice(0, 400));
      return parsearHtmlSoriana(html, sucursal);

    } catch (error) {
      console.error('Error consultando Soriana:', error);
      return [];
    }
  }

  async buscarProductos(termino: string, sucursal: SucursalOaxaca): Promise<Producto[]> {
    const params = `pmin=0.01&q=${encodeURIComponent(termino)}&srule=own-brand-sorting&start=0&sz=24`;
    return this.consultarGrid(params, sucursal);
  }

  async obtenerOfertas(sucursal: SucursalOaxaca): Promise<Producto[]> {
    const params = 'pmin=0.01&q=despensa&srule=Sorting%20Offer&start=0&sz=36';
    const productos = await this.consultarGrid(params, sucursal);
    return productos
      .filter((prod) => prod.esOferta)
      .sort((a, b) => b.porcentajeDescuento - a.porcentajeDescuento);
  }
}