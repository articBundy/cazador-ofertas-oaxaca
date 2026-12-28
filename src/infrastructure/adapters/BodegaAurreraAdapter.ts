import { TiendaAdapter } from '@/domain/interfaces/TiendaAdapter';
import { Producto } from '@/domain/models/Producto';
import { SucursalOaxaca } from '@/domain/models/Sucursal';
import { mapearProductoBodega } from './bodegaMapper';
import { crearVariablesBodega } from './bodegaQueryVars';
import { fetchConProxy } from '../http/fetchConProxy';

export class BodegaAurreraAdapter implements TiendaAdapter {
  readonly nombreTienda = 'Bodega Aurrera' as const;

  private readonly hashQuery =
    'b3c104cdff0abcbea0060ca411d70f586e49e7701a58fa0c82b7402e6bb3e7cd';

  private construirHeaders(sucursal: SucursalOaxaca) {
    const acid = 'a1a9bc4f-5a28-4f5e-a93f-ac07ab025053';
    const vKey = `prod:v4:${acid}`;
    const nodeId = sucursal.identificadorInterno;
    const cp = sucursal.codigoPostal;

    const locData = Buffer.from(
      JSON.stringify({
        intent: 'PICKUP',
        assortment: { nodeId, intent: 'PICKUP' },
        pickup: [{ nodeId, address: { postalCode: cp, state: 'OAX', country: 'MX' } }],
        shippingAddress: { postalCode: cp, state: 'OAX', countryCode: 'MX' },
        isExplicit: true,
        validateKey: vKey,
      })
    ).toString('base64');

    const locGuest = Buffer.from(
      JSON.stringify({
        intent: 'PICKUP',
        isExplicit: true,
        storeIntent: 'PICKUP',
        pickup: { nodeId },
        shippingAddress: { postalCode: cp, state: 'OAX' },
        postalCode: { base: cp },
        validateKey: vKey,
      })
    ).toString('base64');

    return {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0',
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'x-apollo-operation-name': 'Search',
      'x-o-bu': 'BODEGA-MX',
      'x-o-mart': 'B2C',
      'x-o-platform': 'rweb',
      'x-o-segment': 'oaoh',
      'x-o-vertical': 'EA',
      'tenant-id': 'kifyok',
      'Cookie': `ACID=${acid}; _intlbu=false; _m=9; _shcc=MX; assortmentStoreId=${nodeId}; hasACID=true; hasLocData=1; locDataV3=${locData}; locGuestData=${locGuest}; xptc=assortmentStoreId%2B${nodeId}`,
    };
  }

  async buscarProductos(termino: string, sucursal: SucursalOaxaca): Promise<Producto[]> {
    try {
      const variables = crearVariablesBodega(termino);
      const host = ['https://www', 'bodegaaurrera', 'com', 'mx'].join('.');
      const url = `${host}/orchestra/snb/graphql/Search/${this.hashQuery}/search?variables=${encodeURIComponent(variables)}`;

      // const res = await fetch(url, { headers: this.construirHeaders(sucursal) });
      const res = await fetchConProxy(url, this.construirHeaders(sucursal));
      const json = await res.json();
      const stacks = json?.data?.search?.searchResult?.itemStacks || [];
      const items = stacks.flatMap((s: any) => s.itemsV2 || s.items || []);

      return items
        .map((item: any) => mapearProductoBodega(item, sucursal))
        .filter((prod: Producto | null): prod is Producto => prod !== null && prod.disponible);
    } catch (error) {
      console.error('Error consultando Bodega Aurrera:', error);
      return [];
    }
  }

  async obtenerOfertas(sucursal: SucursalOaxaca): Promise<Producto[]> {
    const categorias = ['despensa', 'aceite', 'atun', 'leche'];
    const resultados = await Promise.all(
      categorias.map((cat) => this.buscarProductos(cat, sucursal))
    );

    return resultados
      .flat()
      .filter((prod) => prod.esOferta)
      .sort((a, b) => b.porcentajeDescuento - a.porcentajeDescuento);
  }
}