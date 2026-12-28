# TechDesk – Sistema de gestión de soporte técnico multiplataforma

Proyecto ACA de Arquitectura de Software · Ingeniería de Sistemas · CUN

TechDesk permite centralizar el reporte, la atención y el seguimiento de incidentes tecnológicos en una institución educativa. Los clientes web, de escritorio y móvil comparten un servidor y una base de datos; por ello, una solicitud creada en cualquiera de los entornos puede consultarse desde los demás, según los permisos del usuario.

![Arquitectura de contenedores](diagramas/02_contenedores.png)

## 1. Contenido de la entrega

| Entorno o recurso | Ubicación | Tecnología |
|---|---|---|
| Aplicación web | [web/](web/) | HTML, CSS y JavaScript |
| Escritorio | [Descargar JAR](desktop/dist/TechDeskDesktop.jar) | Java 21 y Swing |
| Aplicación móvil Android | [Descargar APK](android/dist/TechDeskMobile.apk) | Android Java y WebView |
| Interfaz móvil web | [web/mobile/](web/mobile/) | HTML, CSS y JavaScript |
| Servidor y API | [src/](src/) | Node.js, HTTP y JSON |
| Esquema de datos | [database/schema.sql](database/schema.sql) | SQLite |
| Arquitectura | [diagramas/](diagramas/) | Modelo C4 y despliegue |
| Pruebas y evidencias | [tests/](tests/), [evidencias/android/](evidencias/android/) | Pruebas de integración y APK en emulador |

El repositorio contiene el código y los ejecutables para una demostración académica local. El enlace de GitHub no es un sitio web desplegado: se debe iniciar el servidor para utilizar TechDesk.

## 2. Requisitos

- Node.js 24 recomendado (mínimo 22.13, con node:sqlite).
- Navegador moderno: Chrome, Edge, Firefox o Safari.
- Java 21 o superior para ejecutar el JAR; JDK 21 para volver a compilarlo.
- Android 7.0 (API 24) o posterior, o un emulador compatible, para instalar el APK.
- Red Wi-Fi privada de confianza si los dispositivos se conectan a un servidor en otro equipo.

No es necesario instalar dependencias de npm, configurar un servidor externo de bases de datos ni instalar Android Studio para usar el APK ya compilado.

## 3. Instalación y ejecución

### 3.1 Obtener el proyecto

Descarga el repositorio completo desde Code → Download ZIP en GitHub y descomprímelo, o clónalo con Git (se requiere autorización si el repositorio es privado):

```bash
git clone https://github.com/lauracifuentesp-ai/TechDesk.git
cd TechDesk
```

Abre la carpeta que contiene package.json y ejecuta los comandos siguientes desde esa ubicación.

### 3.2 Servidor y aplicación web

```bash
node --version
npm start
```

En el navegador abre:

- Web administrativa: http://localhost:3000/
- Interfaz móvil web: http://localhost:3000/mobile/
- Comprobación de API: http://localhost:3000/api/health

Deja la terminal del servidor abierta mientras utilizas los clientes. Al iniciar por primera vez, se crea automáticamente data/techdesk.sqlite con datos ficticios; no necesitas ejecutar manualmente schema.sql. Para finalizar el servidor, presiona Ctrl+C.

### 3.3 Aplicación de escritorio

Con el servidor en ejecución, abre otra terminal en la raíz del proyecto:

```bash
java -version
java -jar desktop/dist/TechDeskDesktop.jar
```

En la pantalla de inicio utiliza http://localhost:3000 como dirección del servidor. Ingresa con una cuenta de prueba. Consulta [la guía de escritorio](desktop/README.md) si necesitas recompilar el JAR.

### 3.4 Aplicación móvil Android

Instala el archivo [TechDeskMobile.apk](android/dist/TechDeskMobile.apk) en un dispositivo Android de pruebas o en un emulador autorizado. Es una compilación de depuración para demostración académica, no distribuida en una tienda de aplicaciones.

Si el Android físico y el servidor están conectados a la misma red privada, detén primero el servidor anterior y arráncalo escuchando la red local:

**macOS / Linux**

```bash
HOST=0.0.0.0 npm start
```

**Windows PowerShell**

```powershell
$env:HOST = "0.0.0.0"
npm start
```

Consulta la IP privada del equipo servidor (en macOS, por ejemplo, `ipconfig getifaddr en0`; en Windows, `ipconfig`). Abre TechDesk en Android, configura `http://IP-DEL-SERVIDOR:3000` sustituyendo la IP por la dirección obtenida y pulsa Conectar.

Si usas un emulador Android estándar en el mismo equipo donde se ejecuta el servidor, utiliza http://10.0.2.2:3000. No uses localhost desde el teléfono para acceder a otro equipo.

### 3.5 Uso en iPhone

El APK no se instala en iOS. Con el servidor escuchando en la red privada, abre Safari en el iPhone y accede a `http://IP-DEL-SERVIDOR:3000/mobile/`. La interfaz móvil web permite registrar solicitudes, consultar su estado y revisar el historial.

Consulta [README_MOVIL.md](README_MOVIL.md) para conocer el procedimiento de compilación y verificación del APK.

## 4. Usuarios de demostración

| Rol | Correo | Contraseña de prueba |
|---|---|---|
| Administrador TI | admin@techdesk.test | DemoAdmin123 |
| Técnico de soporte | tecnico@techdesk.test | DemoTec123 |
| Docente / solicitante | docente@techdesk.test | DemoDoc123 |

Son cuentas ficticias creadas automáticamente para la evaluación. No corresponden a credenciales institucionales.

## 5. Demostración del sistema integrado

1. Iniciar el servidor.
2. Acceder desde la interfaz móvil como docente y registrar una solicitud de soporte ficticia.
3. Iniciar sesión como administrador en la web y actualizar la lista. Localizar la solicitud, asignar al técnico de prueba y cambiar el estado a En proceso.
4. Ingresar al JAR como técnico, actualizar las solicitudes y localizar el mismo identificador. Registrar una nota y cambiar el estado a Resuelta.
5. Volver al cliente móvil, actualizar la lista y consultar el detalle y el historial.
6. Comprobar que los tres entornos muestran los cambios y el mismo identificador.

Las pantallas deben actualizarse para consultar los cambios guardados. La aplicación no implementa sincronización en tiempo real mediante WebSockets.

## 6. Arquitectura

Se adoptó el modelo C4 (contexto, contenedores y componentes), complementado con un diagrama de despliegue. El estilo arquitectónico es cliente-servidor con separación lógica en presentación, negocio y persistencia. El servidor es una aplicación monolítica organizada por responsabilidades, no un conjunto de microservicios.

| Componente | Responsabilidad |
|---|---|
| web/app.js | Presentación y consumo de API desde la web |
| web/mobile/app.js | Presentación móvil y consumo de API |
| TechDeskDesktop.java | Interfaz Swing y acciones del usuario |
| ApiClient.java / Json.java | Comunicación HTTP y procesamiento JSON del cliente Java |
| MainActivity.java | Configuración de dirección del servidor y WebView de Android |
| src/server.js | Servicio HTTP, rutas REST, archivos estáticos y errores |
| src/service.js | Sesiones, permisos, validaciones, reglas de solicitudes e historial |
| src/db.js | Inicialización de SQLite y utilidades de acceso a datos y contraseñas |
| database/schema.sql | Tablas, relaciones y restricciones |

Los clientes no consultan SQLite directamente: todas las operaciones se realizan mediante el servidor. La lógica de negocio contiene algunas consultas SQL y comparte la conexión SQLite; la separación por capas es lógica y no constituye una arquitectura hexagonal estricta. Los diagramas y sus fuentes editables se encuentran en [diagramas/](diagramas/).

### API principal

| Método | Ruta | Operación |
|---|---|---|
| GET | /api/health | Estado del servidor |
| POST | /api/login | Autenticación |
| POST | /api/logout | Cierre de sesión |
| GET | /api/me | Perfil de usuario |
| GET | /api/tickets | Consulta según rol |
| POST | /api/tickets | Creación de solicitud |
| GET | /api/tickets/:id | Detalle e historial |
| PATCH | /api/tickets/:id | Gestión de estado, prioridad y asignación |
| GET | /api/technicians | Consulta de técnicos autorizada |

Las rutas protegidas requieren el encabezado Authorization: Bearer seguido de un token de sesión. Las solicitudes y respuestas de la API usan JSON.

## 7. Pruebas y validación

Ejecuta desde la raíz:

```bash
npm test
```

Las pruebas de Node.js verifican autenticación, permisos, registro, cambios de estado, historial, entrega de recursos móviles y visibilidad de las solicitudes. Utilizan bases de datos temporales en memoria.

| Evidencia | Alcance |
|---|---|
| Prueba de API | Flujo de solicitudes, validaciones y roles |
| Prueba Java | Cliente HTTP, registro, asignación, resolución e historial |
| Demostración local | Interacción web, JAR e interfaz móvil en iPhone por Wi-Fi |
| GitHub Actions – Compilar APK TechDesk | Generación del APK de depuración |
| GitHub Actions – Probar APK Android | Instalación del APK en emulador; inicio de sesión, consulta, creación visible para el administrador en la API e historial |

La evidencia del APK se conserva en [Evidencias-APK-Android.zip](evidencias/android/Evidencias-APK-Android.zip). El archivo resultado.json del ZIP indica una ejecución exitosa. Las capturas 03 y 04 son idénticas; la 04 no se considera evidencia independiente. La verificación de Android se realizó en un emulador, no en un teléfono Android físico. La validación en iPhone corresponde al cliente móvil web.

Para repetir la prueba de escritorio consulta su README. Para repetir la compilación y prueba automatizada Android consulta README_MOVIL.md.

## 8. Alcance y seguridad

Esta versión académica utiliza una base de datos SQLite central y sesiones en memoria. Es apropiada para una demostración controlada; no ha sido certificada para producción ni sometida a pruebas de carga o auditorías de seguridad. Al reiniciar el servidor, las sesiones deben iniciarse de nuevo, pero las solicitudes persistentes se conservan.

Utiliza exclusivamente datos de prueba. El archivo de base local no se incluye en Git. El modo de red local usa HTTP: no exponer el puerto 3000 a Internet, no desactivar el firewall y no usar credenciales reales. Un despliegue de producción exigiría HTTPS, manejo seguro de usuarios y contraseñas, gestión de sesiones, medidas contra abuso, copias de seguridad, monitoreo y pruebas de rendimiento. La aplicación requiere conexión al servidor y no ofrece operaciones sin conexión.
