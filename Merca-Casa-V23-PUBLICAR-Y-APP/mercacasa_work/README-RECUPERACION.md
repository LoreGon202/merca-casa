# Merca Casa V17 — recuperación real por correo

Esta versión corrige el problema `Failed to fetch` cuando se abre el HTML directamente como archivo. La recuperación real requiere ejecutar el servidor.

## 1. Instalar

Requiere Node.js 18+. En la carpeta del proyecto:

```bash
npm install
```

## 2. Configurar el correo

Copia `.env.example` como `.env`. La opción recomendada es Resend: configura `RESEND_API_KEY` y `RESEND_FROM`. Resend expone una API HTTPS para enviar correos; para usar un remitente de tu propio dominio, verifica ese dominio primero.

También puedes usar SMTP (por ejemplo Gmail con una contraseña de aplicación).

## 3. Ejecutar

```bash
npm start
```

Abre:

`http://localhost:3000`

**No abras `index.html` con doble clic (`file://`)**, porque el navegador no tendrá el servidor `/api` y aparecerá `Failed to fetch`.

## Flujo de recuperación

1. ¿Olvidaste tu contraseña?
2. Solo aparece la pantalla de recuperación.
3. Escribe el correo.
4. El servidor genera un código aleatorio de 8 caracteres.
5. El código se envía al correo.
6. El código vence en 10 minutos y solo sirve una vez.
7. Se introduce el código y la nueva contraseña.

Las claves de correo **no se guardan dentro del código fuente**. Deben ir en `.env`.
