import type { TrafficPoint } from './types';

const base: number[] = [
  1180, 1245, 1098, 1320, 1410, 980, 870, 1260, 1335, 1290, 1405, 1510, 1050, 940,
  1372, 1448, 1390, 1502, 1610, 1120, 1015, 1490, 1555, 1470, 1598, 1685, 1210, 1095, 1620, 1712,
];

export const traffic: TrafficPoint[] = base.map((views, i) => {
  const day = new Date(Date.UTC(2026, 10, 5));
  day.setUTCDate(day.getUTCDate() + i);
  return {
    date: day.toISOString().slice(0, 10),
    views,
    visitors: Math.round(views * 0.72),
  };
});

export const deviceSplit = [
  { label: 'Móvil', value: 58 },
  { label: 'Escritorio', value: 34 },
  { label: 'Tablet', value: 8 },
];

export const trafficSources = [
  { label: 'Búsqueda orgánica', value: 52 },
  { label: 'Redes sociales', value: 24 },
  { label: 'Directo', value: 16 },
  { label: 'Boletín', value: 8 },
];

export const monthlyViews = [
  { month: 'Jul', views: 31200 },
  { month: 'Ago', views: 34800 },
  { month: 'Sep', views: 38600 },
  { month: 'Oct', views: 42900 },
  { month: 'Nov', views: 47300 },
  { month: 'Dic', views: 21400 },
];
