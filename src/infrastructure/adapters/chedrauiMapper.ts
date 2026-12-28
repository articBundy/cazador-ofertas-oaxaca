import { Producto } from '@/domain/models/Producto';
import { SucursalOaxaca } from '@/domain/models/Sucursal';

export function mapearProductoChedraui(itemRaw: any, sucursal: SucursalOaxaca): Producto | null {
    const sku = itemRaw.items?.[0];
    const oferta = sku?.sellers?.[0]?.commertialOffer;

    if (!sku || !oferta) return null;

    const precioActual = Number(oferta.Price || 0);
    const precioRegular = Number(oferta.ListPrice || precioActual);
    const esOferta = precioRegular > precioActual && precioActual > 0;
    const porcentajeDescuento = esOferta
        ? Math.round(((precioRegular - precioActual) / precioRegular) * 100)
        : 0;

    return {
        id: `chedraui-${itemRaw.productId}`,
        nombre: itemRaw.productName || 'Sin nombre',
        marca: itemRaw.brand || 'Genérico',
        tienda: 'Chedraui',
        sucursales: [sucursal.nombre.replace('Chedraui Oaxaca ', '')],
        precioRegular,
        precioActual,
        porcentajeDescuento,
        esOferta,
        disponible: Boolean(oferta.IsAvailable),
        imagenUrl: sku.images?.[0]?.imageUrl || '',
        productoUrl: itemRaw.link || 'https://chedraui.com.mx',
    };
}