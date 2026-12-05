# Cafecito Boliviano

Réplica de arquitectura de Perfect Daily Grind enfocada en Bolivia. Sitio estático
con Astro e islas de React, publicado en GitHub Pages bajo `cafecitoboliviano.stuko.dev`.

Todo el contenido es simulado: artículos, autores, empleos, eventos, suscriptores y
el módulo de administración funcionan con datos de demostración guardados en
`localStorage`. No hay backend.

## Comandos

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Estructura

- `src/data`: datos simulados y tipos.
- `src/pages`: vistas públicas y `/admin`.
- `src/components`: componentes públicos.
- `src/admin`: módulo de administración en React.
- `src/styles`: sistema de diseño público y de administración.

## Despliegue

Push a `main`. El flujo `.github/workflows/deploy.yml` compila y publica en
GitHub Pages. `public/CNAME` fija el dominio `cafecitoboliviano.stuko.dev`.
