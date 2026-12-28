import * as cheerio from 'cheerio';
import { Producto } from '@/domain/models/Producto';
import { SucursalOaxaca } from '@/domain/models/Sucursal';

function limpiarPrecio(texto: string): number {
  const limpio = texto.replace(/[^0-9.]/g, '');
  return parseFloat(limpio) || 0;
}

export function parsearHtmlSoriana(html: string, sucursal: SucursalOaxaca): Producto[] {
  const $ = cheerio.load(html);
  const productos: Producto[] = [];

  $('.product-tile, .product').each((index, element) => {
    const el = $(element);
    const nombre = el.find('.pdp-link a, .product-name').first().text().trim();
    if (!nombre) return;

    const precioActualTexto = el.find('.sales .value, .price .sales').first().text().trim();
    const precioRegularTexto = el.find('.strike-through .value, .list .value').first().text().trim();

    const precioActual = limpiarPrecio(precioActualTexto);
    const precioRegular = limpiarPrecio(precioRegularTexto) || precioActual;
    if (precioActual <= 0) return;

    const esOferta = precioRegular > precioActual;
    const porcentajeDescuento = esOferta
      ? Math.round(((precioRegular - precioActual) / precioRegular) * 100)
      : 0;

    const enlaceRelativo = el.find('.pdp-link a, a.thumb-link').first().attr('href') || '';
    const imagenUrl = el.find('img.tile-image, img').first().attr('data-src') || el.find('img').first().attr('src') || '';
    const idRaw = el.attr('data-pid') || `${index}-${Date.now()}`;

    productos.push({
      id: `soriana-${idRaw}`,
      nombre,
      marca: 'Soriana',
      tienda: 'Soriana',
      sucursales: [sucursal.nombre],
      precioRegular,
      precioActual,
      porcentajeDescuento,
      esOferta,
      disponible: true,
      imagenUrl,
      productoUrl: enlaceRelativo.startsWith('http') ? enlaceRelativo : `https://soriana.com${enlaceRelativo}`,
    });
  });

  return productos;
}