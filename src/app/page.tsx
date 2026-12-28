'use client';

import { useState, useEffect } from 'react';
import { Producto } from '@/domain/models/Producto';
import { SUCURSALES_OAXACA } from '@/domain/models/Sucursal';
import { ProductoCard } from '@/components/ProductoCard';

export default function HomePage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [tienda, setTienda] = useState('todas');
  const [soloOfertas, setSoloOfertas] = useState(false);
  const [cargando, setCargando] = useState(true);

  const tiendasUnicas = Array.from(new Set(SUCURSALES_OAXACA.map((s) => s.tienda)));

  const consultarApi = async (termino = busqueda, tiendaFiltro = tienda) => {
    setCargando(true);
    try {
      const params = new URLSearchParams({
        q: termino,
        tienda: tiendaFiltro,
      });
      const res = await fetch(`/api/productos?${params.toString()}`);
      const data = await res.json();
      setProductos(data.productos || []);
    } catch (error) {
      console.error('Error al cargar productos:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    consultarApi(busqueda, tienda);
  }, [tienda]);

  const manejarBusqueda = (e: React.FormEvent) => {
    e.preventDefault();
    consultarApi(busqueda, tienda);
  };

  const listaFiltrada = soloOfertas
    ? productos.filter((p) => p.esOferta)
    : productos;

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-6">
          <h1 className="text-3xl font-extrabold text-gray-900">
            Cazador de Ofertas Oaxaca 🛒
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            Compara precios y disponibilidad real en tiendas físicas de Oaxaca
          </p>
        </header>

        <section className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-col md:flex-row gap-3">
          <select
            value={tienda}
            onChange={(e) => setTienda(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm text-gray-800 bg-white md:w-56"
          >
            <option value="todas">🏪 Todas las tiendas</option>
            {tiendasUnicas.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <form onSubmit={manejarBusqueda} className="flex flex-1 gap-2">
            <input
              type="text"
              placeholder="Buscar producto (ej. atún, leche, aceite)..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="border rounded-lg px-4 py-2 text-sm text-gray-800 flex-1"
            />
            <button
              type="submit"
              className="bg-orange-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-orange-700"
            >
              Buscar
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setBusqueda('');
              consultarApi('', tienda);
            }}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-300"
          >
            🔥 Ofertas del día
          </button>
        </section>

        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-600">
            Mostrando <strong>{listaFiltrada.length}</strong> productos únicos
          </p>
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={soloOfertas}
              onChange={(e) => setSoloOfertas(e.target.checked)}
              className="rounded"
            />
            Mostrar solo con descuento
          </label>
        </div>

        {cargando ? (
          <p className="text-center py-12 text-gray-500">
            Consultando inventario en Oaxaca...
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {listaFiltrada.map((prod) => (
              <ProductoCard key={`${prod.tienda}-${prod.id}`} producto={prod} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}