import type { MediaItem } from './types';

const seeds: [string, string, string][] = [
  ['Portada recap 5 de diciembre', 'recap-512.webp', 'recap-512'],
  ['Ladera de Caranavi', 'caranavi-2212.webp', 'caranavi-2212'],
  ['Tanques de fermentación', 'fermenta-1201.webp', 'fermenta-1201'],
  ['Tostadora de tambor', 'tostaduria-1130.webp', 'tostaduria-1130'],
  ['Báscula con café verde', 'precio-1103.webp', 'precio-1103'],
  ['Extracción de espresso', 'espresso-1125.webp', 'espresso-1125'],
  ['Filtro con agua', 'agua-1126.webp', 'agua-1126'],
  ['Bolsas de café en estantería', 'consumidor-1124.webp', 'consumidor-1124'],
  ['Mesa de cata', 'presidencial-1123.webp', 'presidencial-1123'],
  ['Camino hacia la finca', 'beni-1120.webp', 'beni-1120'],
  ['Bolsas con válvula', 'empaques-1118.webp', 'empaques-1118'],
  ['Horno V60', 'v60-1117.webp', 'v60-1117'],
  ['Curva de tueste en pantalla', 'curva-1110.webp', 'curva-1110'],
  ['Interior de tostadora', 'mantenimiento-1109.webp', 'mantenimiento-1109'],
  ['Caja y cuaderno de cuentas', 'costos-1106.webp', 'costos-1106'],
  ['Taller de formación', 'baristas-1105.webp', 'baristas-1105'],
  ['Contenedores de carga', 'export-1104.webp', 'export-1104'],
  ['Cafetal con sombra', 'sombra-1103.webp', 'sombra-1103'],
];

export const media: MediaItem[] = seeds.map((s, i) => ({
  id: 'm' + (i + 1),
  title: s[0],
  file: s[1],
  width: 1200,
  height: 800,
  uploaded: `2026-11-${String((i % 27) + 1).padStart(2, '0')}`,
  seed: s[2],
  usedIn: i % 3 === 0 ? 'Artículo destacado' : 'Artículo',
}));
