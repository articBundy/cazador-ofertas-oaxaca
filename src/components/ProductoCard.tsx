import { Producto } from '@/domain/models/Producto';

interface Props {
  producto: Producto;
}

export function ProductoCard({ producto }: Props) {
  const colorTienda =
    producto.tienda === 'Bodega Aurrera'
      ? 'bg-emerald-100 text-emerald-800'
      : producto.tienda === 'Walmart'
        ? 'bg-blue-100 text-blue-800'
        : 'bg-orange-100 text-orange-800';

  return (
    <div className="border rounded-xl p-4 bg-white shadow-sm hover:shadow-md transition flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className={`text-xs font-bold px-2 py-1 rounded ${colorTienda}`}>
            {producto.tienda}
          </span>
          {producto.esOferta && (
            <span className="text-xs font-bold px-2 py-1 rounded bg-green-600 text-white">
              -{producto.porcentajeDescuento}% OFF
            </span>
          )}
        </div>

        {producto.imagenUrl && (
          <img
            src={producto.imagenUrl}
            alt={producto.nombre}
            className="w-full h-36 object-contain my-2"
          />
        )}

        <h3 className="font-semibold text-gray-800 text-sm line-clamp-2">
          {producto.nombre}
        </h3>

        <div className="mt-2">
          <p className="text-[11px] font-medium text-gray-500 mb-1">
            📍 Disponible en:
          </p>
          <div className="flex flex-wrap gap-1">
            {producto.sucursales.map((suc) => (
              <span
                key={suc}
                className="text-[11px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md border border-gray-200"
              >
                {suc}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t">
        {producto.esOferta && (
          <p className="text-xs text-gray-400 line-through">
            Regular: ${producto.precioRegular.toFixed(2)}
          </p>
        )}
        <p className="text-xl font-extrabold text-gray-900">
          ${producto.precioActual.toFixed(2)}
        </p>
        <a
          href={producto.productoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 block text-center text-xs font-semibold bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
        >
          Ver en tienda
        </a>
      </div>
    </div>
  );
}