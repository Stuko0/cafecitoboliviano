import type { SectionGroup } from './types';

export const groups: SectionGroup[] = [
  {
    id: 'industria',
    name: 'Industria',
    description: 'Caficultura, procesamiento, tostado y gestión de cafeterías en Bolivia.',
    subsections: [
      {
        slug: 'produccion-y-comercio',
        name: 'Producción y Comercio',
        categories: [
          'caficultura',
          'procesamiento',
          'variedades',
          'almacenamiento',
          'comercio',
          'guias-origen',
          'compra-verde',
          'tendencias-origen',
          'organico-justo',
          'concursos',
        ],
      },
      {
        slug: 'tostado',
        name: 'Tostado',
        categories: ['gestion-tostaduria', 'tostado-casero', 'fundamentos-tueste', 'equipos-tueste', 'tendencias-tueste'],
      },
      {
        slug: 'cafeterias-y-baristas',
        name: 'Cafeterías y Baristas',
        categories: ['baristas', 'gestion-cafeteria', 'leches-vegetales', 'espresso', 'filtro', 'educacion-barista'],
      },
    ],
  },
  {
    id: 'consumidor',
    name: 'Consumidor',
    description: 'Bebidas, preparación, rutas de café y tendencias de consumo en el país.',
    subsections: [
      {
        slug: 'esenciales-del-cafe',
        name: 'Esenciales del Café',
        categories: ['bebidas', 'preparacion', 'otros-esenciales', 'recetas', 'tendencias-consumidor'],
      },
      {
        slug: 'otro',
        name: 'Otro',
        categories: ['rutas', 'cocteles', 'otros-alimentos', 'sostenibilidad'],
      },
    ],
  },
  {
    id: 'noticias',
    name: 'Noticias y Actualizaciones',
    description: 'Resumen semanal, movimientos del mercado y política pública del café.',
    subsections: [
      {
        slug: 'resumen-semanal',
        name: 'Resumen Semanal',
        categories: ['resumen-semanal'],
      },
      {
        slug: 'noticias-y-eventos',
        name: 'Noticias y Eventos',
        categories: ['noticias-eventos', 'politica'],
      },
      {
        slug: 'mercado-y-precios',
        name: 'Mercado y Precios',
        categories: ['mercado-precios', 'exportacion'],
      },
    ],
  },
];
