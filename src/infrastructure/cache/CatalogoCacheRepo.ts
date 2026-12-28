import { Redis } from '@upstash/redis';
import { Producto } from '@/domain/models/Producto';

export class CatalogoCacheRepo {
  private readonly redis: Redis | null;
  private readonly llave = 'oaxaca:catalogo:walmart_bodega';

  constructor() {
    const url = process.env.KV_REST_API_URL;
    const token = process.env.KV_REST_API_TOKEN;
    this.redis = url && token ? new Redis({ url, token }) : null;
  }

  async guardarProductos(productos: Producto[]): Promise<void> {
    if (!this.redis || productos.length === 0) return;
    await this.redis.set(this.llave, productos);
  }

  async obtenerProductos(termino: string, tienda: string): Promise<Producto[]> {
    if (!this.redis) return [];
    const todos = (await this.redis.get<Producto[]>(this.llave)) || [];

    return todos.filter((p) => {
      const coincideTienda = !tienda || tienda === 'todas' || p.tienda === tienda;
      const coincideTexto =
        !termino ||
        p.nombre.toLowerCase().includes(termino.toLowerCase()) ||
        p.marca.toLowerCase().includes(termino.toLowerCase());
      return coincideTienda && coincideTexto;
    });
  }
}