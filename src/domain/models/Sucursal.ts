import { NombreTienda } from './Producto';

export interface SucursalOaxaca {
  id: string;
  nombre: string;
  codigoPostal: string;
  tienda: NombreTienda;
  identificadorInterno: string;
}

export const SUCURSALES_OAXACA: SucursalOaxaca[] = [
  {
    id: 'chedraui-reforma',
    nombre: 'Chedraui Oaxaca Reforma',
    codigoPostal: '68050',
    tienda: 'Chedraui',
    identificadorInterno: '0099',
  },
  {
    id: 'chedraui-la-noria',
    nombre: 'Chedraui Oaxaca La Noria (Periférico)',
    codigoPostal: '68120',
    tienda: 'Chedraui',
    identificadorInterno: '0025',
  },
  {
    id: 'chedraui-madero',
    nombre: 'Chedraui Oaxaca Madero (Santa Rosa)',
    codigoPostal: '68030',
    tienda: 'Chedraui',
    identificadorInterno: '0125',
  },
  {
    id: 'ba-naranjos',
    nombre: 'Bodega Aurrera Naranjos',
    codigoPostal: '68050',
    tienda: 'Bodega Aurrera',
    identificadorInterno: '3669',
  },
  {
    id: 'ba-santa-rosa',
    nombre: 'Bodega Aurrera Santa Rosa',
    codigoPostal: '68016',
    tienda: 'Bodega Aurrera',
    identificadorInterno: '1089',
  },
  {
    id: 'ba-montoya',
    nombre: 'Bodega Aurrera Montoya',
    codigoPostal: '68143',
    tienda: 'Bodega Aurrera',
    identificadorInterno: '1765',
  },
    {
    id: 'wm-simbolos-patrios',
    nombre: 'Walmart Símbolos Patrios',
    codigoPostal: '68120',
    tienda: 'Walmart',
    identificadorInterno: '3506',
  },
    {
    id: 'wm-macroplaza',
    nombre: 'Walmart Macroplaza',
    codigoPostal: '71228',
    tienda: 'Walmart',
    identificadorInterno: '1804',
  },
];