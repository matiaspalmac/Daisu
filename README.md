# Daisu: web

Intercambio de idiomas: salas de chat y de voz, mensajes directos, correcciones, vocabulario, quiz y eventos.
Next.js 16, React 19, Tailwind 4, next-intl y Bun. Los datos vienen de `daisu-backend`, el servicio en Go.

## Empezar

Hace falta [Bun](https://bun.sh) 1.5 y la API en marcha (ver el README de `daisu-backend`).

```bash
bun install
cp .env.example .env
bun dev            # http://localhost:3000
```

| Orden | Para qué |
|---|---|
| `bun check` | Tipos |
| `bun lint` | Reglas de código |
| `bun fmt` | Formato |
| `bun test` | Pruebas |
| `bun run build` | Versión de producción |

## Dónde está cada cosa

- `src/app/[locale]`: las páginas. Las de `(private)` exigen sesión en el servidor.
- `src/features`: cada parte de la web (chat, mensajes, eventos, perfil…).
- `src/components`: lo compartido. `src/lib`: cliente de la API, sesión y WebSocket.
- `src/proxy.ts`: idioma, redirección al inicio de sesión y política de seguridad de contenido.
- `locales`: textos en español, inglés y portugués. Los componentes de cliente solo reciben los de `ClientMessages`.

**Variables al compilar.** `APP_URL` es la dirección pública, que va en las canónicas y el sitemap (en Vercel, si falta, se usa la del proyecto). `API_URL` es la de la API; sin ella, `/api` responde 503. `NEXT_PUBLIC_WS_URL` (por ejemplo `wss://api.ejemplo`) solo hace falta donde el servidor de la web no deja pasar WebSocket, como Vercel: el chat va directo a la API con un pase de un solo uso. `NOINDEX=1` pide a los buscadores que no guarden nada: ponla en cualquier servidor o túnel de prueba, nunca en producción.

**Páginas nuevas.** Se añaden también a `src/lib/constants/routes.ts`: el proxy responde 404 a lo que no está ahí. `bun run test:site` pide el sitio compilado y revisa códigos, títulos, canónicas y sitemap.

El navegador habla siempre con este mismo origen: Next.js reenvía `/api` a `API_URL` y la sesión es una cookie
`HttpOnly`. La única conexión aparte es el audio de las llamadas, que va directo al servidor por WebRTC.
El micrófono solo funciona con HTTPS o en `localhost`.

Para publicar web, API y base de datos juntas, ver `daisu-backend`.
