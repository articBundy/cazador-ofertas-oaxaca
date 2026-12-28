import { Producto } from '@/domain/models/Producto';
import { SucursalOaxaca } from '@/domain/models/Sucursal';

export function mapearProductoBodega(item: any, sucursal: SucursalOaxaca): Producto | null {
  if (item?.__typename !== 'Product' || !item?.name) return null;

  const precioActual = Number(item.priceInfo?.currentPrice?.price || 0);
  const precioRegular = Number(
    item.priceInfo?.wasPrice?.price || item.priceInfo?.listPrice?.price || precioActual
  );

  if (precioActual <= 0) return null;

  const enStock = item.availabilityStatusV2?.value === 'IN_STOCK';
  const resumenTienda = Array.isArray(item.fulfillmentSummary)
    ? item.fulfillmentSummary.find(
        (f: any) => f.fulfillment === 'PICKUP' && String(f.storeId) === sucursal.identificadorInterno
      )
    : null;

  if (!enStock || !resumenTienda) return null;

  const esOferta = precioRegular > precioActual;
  const porcentajeDescuento = esOferta
    ? Math.round(((precioRegular - precioActual) / precioRegular) * 100)
    : 0;

  const ruta = item.canonicalUrl || '';
  const baseBodega = ['https://www', 'bodegaaurrera', 'com', 'mx'].join('.');

  return {
    id: `ba-${item.usItemId || item.id}`,
    nombre: item.name,
    marca: item.brand || 'Aurrera',
    tienda: 'Bodega Aurrera',
    sucursales: [sucursal.nombre.replace('Bodega Aurrera ', '')],
    precioRegular,
    precioActual,
    porcentajeDescuento,
    esOferta,
    disponible: true,
    imagenUrl: item.imageInfo?.thumbnailUrl || '',
    productoUrl: ruta.startsWith('http') ? ruta : `${baseBodega}${ruta}`,
  };
}