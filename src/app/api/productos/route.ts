// import { NextRequest, NextResponse } from 'next/server';
// import { ChedrauiAdapter } from '@/infrastructure/adapters/ChedrauiAdapter';
// import { BodegaAurreraAdapter } from '@/infrastructure/adapters/BodegaAurreraAdapter';
// import { WalmartAdapter } from '@/infrastructure/adapters/WalmartAdapter';
// import { BuscadorOfertasService } from '@/application/services/BuscadorOfertasService';

// const servicio = new BuscadorOfertasService([
//   new ChedrauiAdapter(),
//   new BodegaAurreraAdapter(),
//   new WalmartAdapter(),
// ]);

// export async function GET(request: NextRequest) {
//   const { searchParams } = new URL(request.url);
//   const termino = searchParams.get('q')?.trim() || '';
//   const tienda = searchParams.get('tienda')?.trim() || 'todas';

//   const productos = termino
//     ? await servicio.buscarEnTiendas(termino, tienda)
//     : await servicio.obtenerTableroOfertas(tienda);

//   return NextResponse.json({
//     total: productos.length,
//     productos,
//   });
// }
import { NextRequest, NextResponse } from 'next/server';
import { ChedrauiAdapter } from '@/infrastructure/adapters/ChedrauiAdapter';
import { BodegaAurreraAdapter } from '@/infrastructure/adapters/BodegaAurreraAdapter';
import { WalmartAdapter } from '@/infrastructure/adapters/WalmartAdapter';
import { BuscadorOfertasService } from '@/application/services/BuscadorOfertasService';
import { CatalogoCacheRepo } from '@/infrastructure/cache/CatalogoCacheRepo';

const servicio = new BuscadorOfertasService([
  new ChedrauiAdapter(),
  new BodegaAurreraAdapter(),
  new WalmartAdapter(),
]);
const cacheRepo = new CatalogoCacheRepo();

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const termino = searchParams.get('q')?.trim() || '';
  const tienda = searchParams.get('tienda')?.trim() || 'todas';

  let productos = termino
    ? await servicio.buscarEnTiendas(termino, tienda)
    : await servicio.obtenerTableroOfertas(tienda);

  const tieneWalmartOBodega = productos.some(
    (p) => p.tienda === 'Bodega Aurrera' || p.tienda === 'Walmart'
  );

  if (tienda !== 'Chedraui' && !tieneWalmartOBodega) {
    const respaldo = await cacheRepo.obtenerProductos(termino, tienda);
    const filtrados = termino
      ? respaldo
      : respaldo.filter((p) => p.esOferta);

    productos = [...productos, ...filtrados].sort((a, b) =>
      termino
        ? a.precioActual - b.precioActual
        : b.porcentajeDescuento - a.porcentajeDescuento
    );
  }

  return NextResponse.json({
    total: productos.length,
    productos,
  });
}