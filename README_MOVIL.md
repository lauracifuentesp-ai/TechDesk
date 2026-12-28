# TechDesk Móvil

Tercera etapa del proyecto. La interfaz móvil es un cliente web específico para pantallas pequeñas; permite iniciar sesión, registrar solicitudes y consultar su estado e historial. El cliente Android instalable usa una WebView para presentar esta interfaz y un selector de servidor. Los tres clientes utilizan la misma API REST de Node.js y su base de datos SQLite.

## Instalación de la etapa

1. Descomprime el ZIP de la actualización.
2. Mueve la carpeta `TechDesk_Movil` dentro de tu carpeta original `TechDesk`.
3. Abre la carpeta original TechDesk en Visual Studio Code.
4. Detén el servidor con Ctrl+C en su terminal. No elimines la carpeta data ni reemplaces la carpeta raíz.
5. Desde una terminal de la raíz ejecuta:

   ```bash
   node TechDesk_Movil/instalar.mjs
   ```

   El script verifica que el servidor sea el original, copia la interfaz, el proyecto Android y el workflow de compilación, y actualiza únicamente la entrega de archivos estáticos del servidor. No modifica la base de datos, la lógica del negocio ni el JAR.
6. Cuando confirme la instalación, puedes retirar la carpeta temporal `TechDesk_Movil`. Conserva las nuevas carpetas `web/mobile` y `android`, los demás archivos agregados y el workflow oculto `.github/workflows/android.yml`.

## Probar primero en Mac

```bash
npm start
```

Abre http://localhost:3000/mobile/. La interfaz móvil es distinta a la web administrativa. Inicia sesión como docente de prueba (docente@techdesk.test / DemoDoc123), crea un caso y consulta su historial. Verifica que la solicitud aparezca en la web al ingresar como administrador y en el JAR al actualizar.

## Probar el cliente móvil en iPhone

El iPhone no admite APK de Android. La interfaz móvil web se puede usar en Safari y, si está disponible, añadir a la pantalla de inicio como acceso directo/aplicación web. Esta prueba no sustituye la compilación ni la verificación del APK.

1. Conecta el iPhone y la Mac a la misma red Wi-Fi privada y de confianza. No uses información real.
2. Detén el servidor (Ctrl+C) y reinícialo permitiendo conexiones de la red local:

   ```bash
   HOST=0.0.0.0 npm start
   ```

   En otra terminal, consulta la IP local de la conexión Wi-Fi:

   ```bash
   ipconfig getifaddr en0
   ```

3. Abre Safari en el iPhone y escribe `http://IP-DE-LA-MAC:3000/mobile/`, reemplazando IP-DE-LA-MAC por el número obtenido. Si no carga, revisa la red, el firewall de macOS y que el servidor siga activo. No desactives el firewall ni abras puertos de Internet.
4. Inicia sesión con el usuario docente. Crea una solicitud y verifica la sincronización desde los otros dos entornos. Si deseas, usa Compartir → Agregar a pantalla de inicio, si Safari ofrece esa opción.
5. Cuando termine la demostración, detén el servidor (Ctrl+C). Para trabajar solo en Mac de nuevo, ejecuta `npm start`.

## APK Android

El proyecto fuente se encuentra en `android`. El APK aún debe compilarse. No se ha ejecutado ni compilado en un SDK Android en el entorno de preparación, por lo que es necesario validar el resultado de la compilación y probarlo en Android.

### Construcción desde GitHub Actions (sin Android Studio)

Una vez publicado el proyecto en GitHub, conserva el archivo `.github/workflows/android.yml`. Desde la pestaña Actions del repositorio, selecciona "Compilar APK TechDesk" y el botón "Run workflow". El workflow usa JDK 17, SDK Android 35, Android Gradle Plugin 8.9.2 y Gradle 8.11.1. Descarga el artefacto TechDeskMobile-APK y extrae TechDeskMobile.apk. Guárdalo también en el repositorio, por ejemplo en `android/dist/TechDeskMobile.apk`, pues los artefactos de Actions tienen retención limitada.

### Ejecución en Android

Instala el APK de depuración en un dispositivo Android de prueba o en un emulador autorizado. La aplicación abre una pantalla para configurar la dirección del servidor. Desde un emulador Android estándar en la misma Mac, normalmente se usa http://10.0.2.2:3000. En un Android físico usa la IP privada de la Mac y el servidor iniciado en la red de confianza. El APK requiere que la API y la interfaz móvil estén activas; no realiza operaciones sin conexión.

### Limitaciones de seguridad

La app usa HTTP solo para direcciones privadas de demostración, o HTTPS si el servidor dispone de un certificado válido. Mantener las cuentas ficticias exclusivamente en una red de confianza, no publicar el puerto 3000 en Internet y usar HTTPS/autenticación apta para producción antes de un despliegue real. No se omite la validación de certificados.

## Pruebas

```bash
npm test
```

Las pruebas automatizadas verifican entrega de los recursos móviles, autenticación, registro de solicitudes por el docente, visibilidad desde administrador, cambio de estado e historial. La comprobación visual en iPhone y la ejecución del APK se realizan como pruebas manuales.
