Cazador de Ofertas Oaxaca 🛒

Aplicación web full-stack diseñada para comparar precios en tiempo real, detectar descuentos y verificar la disponibilidad física por sucursal en las principales cadenas de supermercados de Oaxaca de Juárez, México.
Construida con Next.js (App Router), TypeScript y Tailwind CSS, aplicando Arquitectura Limpia (Clean Architecture) y Principios SOLID sin depender de servicios de pago ni bases de datos externas.

Características Principales

• Comparación Multi-Cadena en Tiempo Real: Consulta simultáneamente los catálogos de Chedraui, Bodega Aurrera y Walmart.
• Unificación Inteligente por Producto: Agrupa artículos idénticos de una misma cadena en una sola tarjeta, mostrando exactamente en qué sucursales físicas de Oaxaca hay existencia real.
• Tablero de Ofertas y Filtros: Permite visualizar las rebajas más altas del día, filtrar por cadena comercial y aislar únicamente los productos con porcentaje de descuento activo.
• Diseño 100% Responsivo: Interfaz optimizada para computadoras de escritorio y dispositivos móviles (Android e iOS).
• Cero Configuración Externa: No requiere llaves de API, archivos de entorno ni servidores de terceros para ejecutarse en entorno local.

Tiendas y Sucursales Soportadas (Oaxaca)

El sistema consulta el inventario específico de 8 tiendas físicas ubicadas en la zona metropolitana de Oaxaca:

Chedraui

• Chedraui Oaxaca Reforma (C.P. 68050 — ID interno: 0099)
• Chedraui Oaxaca La Noria / Periférico (C.P. 68120 — ID interno: 0025)
• Chedraui Oaxaca Madero / Santa Rosa (C.P. 68030 — ID interno: 0125)

Bodega Aurrera

• Bodega Aurrera Naranjos (C.P. 68050 — Store ID: 3669)
• Bodega Aurrera Santa Rosa (C.P. 68016 — Store ID: 1089)
• Bodega Aurrera Montoya (C.P. 68143 — Store ID: 1765)

Walmart

• Walmart Símbolos Patrios (C.P. 68120 — Store ID: 3506)
• Walmart Macroplaza (C.P. 71228 — Store ID: 1804)

Arquitectura del Proyecto

El código está organizado bajo separación estricta de responsabilidades para facilitar su mantenimiento y escalabilidad:
Mostrar el código

src/
├── domain/                  # Reglas de negocio puras y contratos
│   ├── interfaces/          # Contrato TiendaAdapter (Inversión de Dependencias)
│   └── models/              # Entidades Producto y catálogo de Sucursales
├── application/             # Casos de uso y orquestación
│   └── services/            # BuscadorOfertasService (consultas paralelas y unificación)
├── infrastructure/          # Implementaciones técnicas externas
│   └── adapters/            # Conectores y mappers para Chedraui, Bodega Aurrera y Walmart
├── components/              # Componentes visuales reutilizables (ProductoCard)
└── app/                     # Rutas de interfaz y API Backend de Next.js
    ├── api/productos/       # Endpoint REST GET /api/productos
    ├── icon.svg             # Ícono vectorial de la aplicación
    ├── layout.tsx           # Metadatos y estructura base
    └── page.tsx             # Interfaz principal de búsqueda y filtros


Requisitos Previos

Antes de instalar el proyecto, asegúrate de tener instalado en tu equipo:
• Node.js versión 18.18 o superior (recomendado v20 LTS).
• npm (incluido con Node.js).
• Git para clonar el repositorio.

Guía de Instalación Paso a Paso

1. Clonar el repositorio:
Abre tu terminal y descarga el código fuente:bash
git clone <URL_DE_TU_REPOSITORIO>
cd cazador-ofertas-oaxaca
Usa el código con precaución.
2. Instalar dependencias:
Ejecuta el siguiente comando para descargar los paquetes necesarios:bash
npm install
Usa el código con precaución.

Ejecución y Pruebas


1. Modo Desarrollo (Local)

Inicia el servidor de desarrollo con recarga automática:
bash
npm run dev
Usa el código con precaución.
Una vez compilado, abre tu navegador en localhost:3000.

2. Modo Producción (Local)

Para compilar y ejecutar la versión optimizada del proyecto:
bash
npm run build
npm start
Usa el código con precaución.

3. Pruebas Directas de la API Backend

Puedes validar la respuesta JSON del motor de búsqueda directamente desde tu navegador o herramientas como Postman / cURL:
• Obtener tablero general de ofertas:
GET localhost:3000/api/productos
• Buscar un producto en todas las cadenas:
GET localhost:3000/api/productos?q=atun
• Filtrar por una cadena específica:
GET localhost:3000/api/productos?q=leche&tienda=Chedraui

Consideraciones Técnicas de Red (IP Residencial vs Nube)

• Ejecución en Servidor Local / Red Residencial en México: Al ejecutarse desde una computadora o servidor conectado a una red residencial mexicana, las peticiones hacia Chedraui, Bodega Aurrera y Walmart funcionan al 100% en tiempo real.
• Despliegue en Plataformas Cloud (Vercel, AWS, etc.): Los servidores en la nube utilizan rangos de direcciones IP de centros de datos internacionales. Chedraui responde con normalidad desde la nube, mientras que el firewall de Grupo Walmart (PerimeterX) bloquea peticiones provenientes de centros de datos, devolviendo listas vacías para Bodega Aurrera y Walmart en entornos cloud sin proxy residencial.

Cómo Agregar Nuevas Sucursales o Cadenas

1. Para añadir una nueva sucursal de una cadena existente: Abre src/domain/models/Sucursal.ts y agrega un nuevo objeto al arreglo SUCURSALES_OAXACA con su codigoPostal e identificadorInterno. El sistema la integrará automáticamente en las búsquedas y etiquetas de disponibilidad.
2. Para integrar un nuevo supermercado: Crea una nueva clase en src/infrastructure/adapters/ que implemente la interfaz TiendaAdapter y regístrala en el arreglo de adaptadores dentro de src/app/api/productos/route.ts.