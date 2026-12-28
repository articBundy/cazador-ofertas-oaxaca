import { NextRequest, NextResponse } from 'next/server';
import { BodegaAurreraAdapter } from '@/infrastructure/adapters/BodegaAurreraAdapter';
import { WalmartAdapter } from '@/infrastructure/adapters/WalmartAdapter';
import { BuscadorOfertasService } from '@/application/services/BuscadorOfertasService';
import { CatalogoCacheRepo } from '@/infrastructure/cache/CatalogoCacheRepo';

const servicio = new BuscadorOfertasService([
  new BodegaAurreraAdapter(),
  new WalmartAdapter(),
]);
const cacheRepo = new CatalogoCacheRepo();

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const categoriaUnica = searchParams.get('cat')?.trim();

  const categorias = categoriaUnica
    ? [categoriaUnica]
    : ['despensa', 'aceite', 'atun', 'leche', 'arroz', 'frijol', 'jabon', 'papel'];

  const listas = await Promise.all(
    categorias.map((cat) => servicio.buscarEnTiendas(cat, 'todas'))
  );

  const mapaUnico = new Map();
  for (const prod of listas.flat()) {
    const clave = `${prod.tienda}-${prod.id}`;
    if (!mapaUnico.has(clave)) mapaUnico.set(clave, prod);
  }

  const unificados = Array.from(mapaUnico.values());
  await cacheRepo.guardarProductos(unificados);

  return NextResponse.json({
    mensaje: 'Sincronizacion completada en Upstash Redis',
    totalGuardados: unificados.length,
  });
}