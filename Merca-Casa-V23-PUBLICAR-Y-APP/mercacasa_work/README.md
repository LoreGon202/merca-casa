# Merca Casa V22 — proyecto corregido

Esta versión corrige el problema **Failed to fetch** que aparecía cuando la página intentaba comunicarse con el servidor.

## La diferencia importante
- El servidor ya NO usa Express, better-sqlite3 ni otras dependencias externas.
- **No necesitas ejecutar `npm install`.**
- Solo necesitas tener Node.js instalado.
- La base de datos se guarda en `mercacasa-db.json` dentro de esta carpeta.
- Usuarios, contraseñas (en hash), sesiones, códigos de recuperación y datos de las listas quedan guardados en esa base de datos.
- La recuperación usa el código aleatorio visible dentro de la aplicación, como pediste. El código dura 10 minutos.
- Si abres `index.html` directamente desde el Explorador de Windows, la aplicación entra en modo de prueba local y guarda los datos en el dispositivo para que no aparezca `Failed to fetch`.

## Para usar la versión con base de datos
1. Abre esta carpeta.
2. Haz doble clic en `start.bat`.
3. Espera a ver: `Merca Casa listo en http://localhost:3000`.
4. Abre en Edge o Chrome: `http://localhost:3000`.

## Importante
Para que los datos queden en la base de datos del proyecto, entra siempre por `http://localhost:3000` después de iniciar `start.bat`.

Si ves la pantalla directamente como `content://...`, esa es la vista de archivo descargado; funciona en modo local, pero no está conectada a la base de datos del servidor.

## Publicación
Consulta `README-PUBLICAR.md` para publicar Merca Casa con una URL compartible y preparar la versión Android.
