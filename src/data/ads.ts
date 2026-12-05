import type { AdSlot, Advertiser } from './types';

export const adSlots: AdSlot[] = [
  { id: 'ad1', name: 'Cabecera principal', size: '1110x160', placement: 'Inicio y artículo, sobre el contenido', rate: 250, status: 'Activo' },
  { id: 'ad2', name: 'Barra intermedia', size: '1110x130', placement: 'Entre bloques del inicio y en artículo', rate: 175, status: 'Activo' },
  { id: 'ad3', name: 'Barra lateral', size: '400x250', placement: 'Columna derecha en todas las vistas', rate: 100, status: 'Activo' },
  { id: 'ad4', name: 'Boletín semanal', size: '600x120', placement: 'Correo del viernes', rate: 140, status: 'Sin inventario' },
];

export const advertisers: Advertiser[] = [
  { id: 'av1', name: 'Tostadora Altiplano', plan: 'Cabecera 3 meses', start: '2026-10-01', end: '2026-12-31', status: 'Activo', amount: 750 },
  { id: 'av2', name: 'Escuela de Café Altiplano', plan: 'Barra lateral mensual', start: '2026-11-01', end: '2026-11-30', status: 'Activo', amount: 100 },
  { id: 'av3', name: 'Exportadora Cordillera', plan: 'Patrocinio de sección', start: '2026-09-15', end: '2026-12-15', status: 'Activo', amount: 200 },
  { id: 'av4', name: 'Café Ruta 4', plan: 'Artículo patrocinado', start: '2026-11-10', end: '2026-11-17', status: 'Vencido', amount: 300 },
  { id: 'av5', name: 'Casa del Grano', plan: 'Barra intermedia mensual', start: '2026-12-01', end: '2026-12-31', status: 'Activo', amount: 175 },
  { id: 'av6', name: 'Escuela de Café Altiplano', plan: 'Artículo patrocinado', start: '', end: '', status: 'Pendiente', amount: 300 },
];
