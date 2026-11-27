# Servidor web sencillo en Go

Necesitas tener Go instalado. Ejecuta `go run .` y abre http://localhost:8080. Para detenerlo, presiona `Ctrl+C`.

Edita `static/index.html` para cambiar la página. La ruta `/api/hola` ejecuta una función escrita en Go.

## Despliegue en Vercel

Instala el CLI de Vercel e inicia sesión con `vercel login`. Desde esta carpeta, ejecuta `vercel` para crear un despliegue de prueba o `vercel --prod` para publicar en producción. Vercel ejecuta `api/hola.go` como una función, sin iniciar el servidor de `main.go`.
