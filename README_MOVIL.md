# TechDesk Móvil

TechDesk dispone de una interfaz móvil específica en HTML, CSS y JavaScript y un cliente Android instalable que presenta esa interfaz en una WebView. Ambos se comunican con la misma API REST y la base de datos SQLite del servidor.

## Instalador Android

- Archivo: [android/dist/TechDeskMobile.apk](android/dist/TechDeskMobile.apk).
- Tipo: APK de depuración para evaluación académica.
- Android mínimo: 7.0 (API 24).
- Código fuente: [android/](android/).
- Clase principal: android/app/src/main/java/co/edu/techdesk/mobile/MainActivity.java.

Descarga el APK en un dispositivo Android autorizado para pruebas o en un emulador compatible e instálalo. Si el dispositivo indica que requiere autorización para instalar desde la aplicación que abre el archivo, concédela únicamente para este APK de demostración si confías en su origen.

Con el servidor funcionando, abre TechDesk, indica la URL del servidor y pulsa Conectar. Para el emulador estándar en el mismo equipo usa http://10.0.2.2:3000. En un dispositivo físico usa http://IP-DEL-SERVIDOR:3000 en una red privada, con el servidor escuchando en la red local. El APK requiere conexión a la API y a la interfaz móvil; no almacena solicitudes para uso sin conexión.

Consulta [el README principal](README.md) para iniciar el servidor y conocer las cuentas de prueba.

## Interfaz móvil en iPhone

El APK no es compatible con iOS. La alternativa implementada para iPhone es la interfaz móvil web:

1. Conecta el iPhone y el equipo servidor a la misma red Wi-Fi privada.
2. Ejecuta el servidor permitiendo conexiones locales, según el sistema operativo. En macOS:

   ```bash
   HOST=0.0.0.0 npm start
   ```

3. En otra terminal consulta la IP privada del equipo. En macOS, `ipconfig getifaddr en0` suele mostrar la IP Wi-Fi.
4. Abre Safari y visita http://IP-DEL-SERVIDOR:3000/mobile/, sustituyendo la IP por la obtenida.
5. Inicia sesión como docente de prueba, crea una solicitud y valida que pueda consultarse en los demás clientes.

Si Safari ofrece la opción, se puede agregar la interfaz móvil a la pantalla de inicio. No corresponde a un paquete nativo iOS.

## Recompilar el APK

Desde GitHub Actions, selecciona el workflow **Compilar APK TechDesk** y ejecútalo manualmente si tienes permisos. El flujo de trabajo está en .github/workflows/android.yml; utiliza JDK 17, las herramientas del SDK Android 35 y Gradle 8.11.1.

Al terminar, descarga el artefacto TechDeskMobile-APK y extrae el APK. Si se decide reemplazar el instalador de la entrega, guarda la nueva compilación en android/dist/TechDeskMobile.apk y repite las pruebas. El APK actual ya está compilado, por lo que no se necesita Android Studio para instalarlo.

## Prueba automatizada del APK

El workflow **Probar APK Android**, disponible en .github/workflows/prueba-android.yml, inicia un emulador API 35 e instala el APK que se encuentra en android/dist/TechDeskMobile.apk. Ejecuta android/tests/prueba-apk.mjs, que levanta un servidor de prueba con una base de datos SQLite independiente en memoria y realiza acciones con ADB y WebView DevTools.

Pasos:

1. Abre Actions → Probar APK Android.
2. Elige Run workflow en la rama main si tienes permisos.
3. Al finalizar, comprueba el estado de la ejecución y descarga el artefacto Evidencias-APK-Android.
4. Consulta resultado.json y las capturas generadas.

La ejecución compartida fue exitosa: se instaló el APK, se inició sesión como docente, se consultaron solicitudes, se registró una solicitud visible para el administrador a través de la API y se consultó su historial. Las evidencias originales se conservan en [evidencias/android/](evidencias/android/). La captura 04 es duplicada de la 03 y no documenta de forma independiente el formulario. No se realizó una prueba en Android físico.

## Seguridad

Esta aplicación y sus credenciales ficticias se usan únicamente en la red local de confianza. La WebView está restringida al origen configurado y el cliente admite HTTP para direcciones locales de demostración o HTTPS con certificado válido. Para producción se requieren controles adicionales; no publicar el servidor académico en Internet ni deshabilitar el firewall.
