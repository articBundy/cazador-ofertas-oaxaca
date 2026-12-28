import { NextRequest, NextResponse } from 'next/server';
import { ChedrauiAdapter } from '@/infrastructure/adapters/ChedrauiAdapter';
import { BodegaAurreraAdapter } from '@/infrastructure/adapters/BodegaAurreraAdapter';
import { WalmartAdapter } from '@/infrastructure/adapters/WalmartAdapter';
import { BuscadorOfertasService } from '@/application/services/BuscadorOfertasService';

export const preferredRegion = ['qro1', 'dfw1'];
export const dynamic = 'force-dynamic';

const servicio = new BuscadorOfertasService([
  new ChedrauiAdapter(),
  new BodegaAurreraAdapter(),
  new WalmartAdapter(),
]);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const termino = searchParams.get('q')?.trim() || '';
  const tienda = searchParams.get('tienda')?.trim() || 'todas';

  const productos = termino
    ? await servicio.buscarEnTiendas(termino, tienda)
    : await servicio.obtenerTableroOfertas(tienda);

  return NextResponse.json({
    total: productos.length,
    productos,
  });
}