# Little Web

Una página HTML con TypeScript y Tailwind CSS, servida por Go. Requiere Node.js y Go 1.25 o posterior.

## Desarrollo local

```sh
npm install
npm run build
go run .
```

Abre http://localhost:8080. Para desarrollo con recarga automática, deja Go ejecutándose en una terminal y ejecuta `npm run dev` en otra; abre la dirección que muestra Vite. Vite redirige `/api` al servidor Go local.

La estructura principal es `index.html` (página), `src/main.ts` (interacciones) y `src/style.css` (Tailwind). El botón consulta la función Go `/api/hola`.

## MongoDB

Configura `MONGODB_URI` y `MONGODB_DB` en un archivo `.env` local (ignorado por Git). Abre http://localhost:8080/api/mongo para contar los documentos de la colección `items`; la consulta no crea documentos.

En Vercel, configura estas mismas variables en el proyecto y vuelve a desplegar: el archivo `.env` local no se publica.

## Vercel

Vercel ejecuta `npm run build`, publica `dist` y compila los archivos de `api` como funciones Go. Usa `vercel` para una vista previa o `vercel --prod` para producción.
