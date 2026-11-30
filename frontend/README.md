# Finora frontend

1. `npm install`
2. Levantar el backend en el puerto 3000 (`npm run dev` en `backend`)
3. `npm run dev` y abrir http://localhost:5173

Vite redirige `/api` al backend, por lo que el navegador siempre habla con un único origen y la cookie de sesión funciona sin configuración adicional.

`npm run build` verifica los tipos y genera `dist`.
