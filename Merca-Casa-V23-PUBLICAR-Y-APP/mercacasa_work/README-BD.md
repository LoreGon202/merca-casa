# Base de datos de Merca Casa V22

La base de datos es un archivo JSON llamado `mercacasa-db.json`.

Se crea automáticamente al iniciar el servidor y se actualiza cada vez que:
- se registra una cuenta;
- se inicia sesión;
- se cambia una contraseña;
- se guardan listas/productos/presupuesto.

Esto evita el error de dependencias de V21 (`Cannot find module 'express'`) y hace que el proyecto pueda arrancar con Node.js sin `npm install`.
