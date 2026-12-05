import type { Campaign } from './types';

export const campaigns: Campaign[] = [
  { id: 'n1', subject: 'Resumen del café, semana del 30 de noviembre', segment: 'Todos los activos', sent: '2026-12-04T16:00:00', recipients: 4182, opens: 1839, clicks: 412, status: 'Enviada' },
  { id: 'n2', subject: 'Guía de origen: Caranavi paso a paso', segment: 'Interesados en origen', sent: '2026-11-27T16:00:00', recipients: 4051, opens: 1702, clicks: 388, status: 'Enviada' },
  { id: 'n3', subject: 'Precio de referencia: qué esperar en diciembre', segment: 'Todos los activos', sent: '2026-11-20T16:00:00', recipients: 3918, opens: 1646, clicks: 341, status: 'Enviada' },
  { id: 'n4', subject: 'Resumen del café, semana del 13 de noviembre', segment: 'Todos los activos', sent: '2026-11-13T16:00:00', recipients: 3820, opens: 1566, clicks: 302, status: 'Enviada' },
  { id: 'n5', subject: 'Cata abierta de lotes de Caranavi', segment: 'Cochabamba', sent: '2026-12-15T09:00:00', recipients: 1140, opens: 0, clicks: 0, status: 'Programada' },
  { id: 'n6', subject: 'Guía del Café Presidencial 2026', segment: 'Productores', sent: '', recipients: 860, opens: 0, clicks: 0, status: 'Borrador' },
];
