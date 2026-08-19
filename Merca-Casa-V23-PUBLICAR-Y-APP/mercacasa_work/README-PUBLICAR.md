# Merca Casa — publicar y convertir en app

## 1. Enlace web compartible
Este proyecto ya está preparado para un Web Service de Render.

- Build: `npm install`
- Start: `npm start`
- Health: `/api/health`
- Base de datos: `DB_PATH=/var/data/mercacasa-db.json`
- Disco persistente: `/var/data`

Importante: el disco persistente de Render requiere un servicio de pago. Sin disco, el archivo de datos puede perderse al reiniciar o desplegar.

Pasos:
1. Sube esta carpeta a un repositorio privado o público de GitHub.
2. En Render: New > Web Service > conecta el repositorio.
3. Render puede leer `render.yaml`; si configuras manualmente usa Node, `npm install` y `npm start`.
4. Verifica que el disco esté montado en `/var/data`.
5. Cuando termine, Render dará una URL `https://...onrender.com` que podrás compartir.

## 2. App Android
La forma recomendada es empaquetar esta web con Capacitor. Primero hay que tener publicada la URL del servidor para que la app use la misma cuenta y datos.

En una copia del proyecto, con Node instalado:

    npm install @capacitor/core @capacitor/cli
    npx cap init "Merca Casa" "com.mercacasa.app"
    npx cap add android
    npx cap open android

En Android Studio se genera el APK/AAB. La app debe apuntar al servidor público de Merca Casa para que las cuentas no queden encerradas en el teléfono.
