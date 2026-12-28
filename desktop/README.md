# TechDesk – Cliente de escritorio

Cliente de escritorio desarrollado en Java 21 y Swing. Consume la misma API REST de la versión web; no mantiene una copia independiente de la base de datos.

## Requisitos

- Java 21 o superior.
- Servidor TechDesk iniciado desde la carpeta principal (con `npm start`).
- Para uso en la misma computadora, dirección `http://localhost:3000`.

## Ejecutar

Desde la raíz del proyecto TechDesk, inicia el servidor con `npm start`. Abre otra terminal en esa misma carpeta y ejecuta el JAR sin detener el servidor:

```bash
java -jar desktop/dist/TechDeskDesktop.jar
```

Usa el botón de cuenta de técnico de prueba para entrar o inicia sesión con cualquiera de las cuentas de demostración definidas en el README principal.

## Funcionalidades

- Inicio de sesión mediante la API.
- Consulta y filtrado de solicitudes.
- Registro, asignación y cambio de estado según el rol.
- Notas e historial de seguimiento.
- Actualización desde el servidor central.

Las cuentas son ficticias y la versión es para demostración local. No expongas este servidor en Internet sin las medidas de seguridad indicadas en el README principal.

## Estructura

- `src/techdesk/TechDeskDesktop.java`: interfaz gráfica y coordinación de acciones.
- `src/techdesk/ApiClient.java`: comunicación HTTP con las rutas REST.
- `src/techdesk/Json.java`: codificación y lectura de JSON.
- `dist/TechDeskDesktop.jar`: ejecutable compilado con Java 21.
- `tests/techdesk/SmokeTest.java`: prueba automatizada del cliente HTTP.

## Compilar de nuevo con JDK 21

Ejecutar desde la carpeta principal del proyecto:

```bash
mkdir -p desktop/build
javac -encoding UTF-8 -d desktop/build desktop/src/techdesk/*.java
jar --create --file desktop/dist/TechDeskDesktop.jar --main-class techdesk.TechDeskDesktop -C desktop/build .
```

## Pruebas

El cliente HTTP de Java se probó contra el servidor Node.js con una base de datos de prueba independiente, validando inicio de sesión, registro, asignación, resolución, historial y consulta por otro rol. La interfaz gráfica también se verificó en la Mac de la demostración: se consultaron solicitudes compartidas con la web y el cliente móvil, y se gestionó su estado e historial.

Para repetir la prueba, utiliza una instancia de servidor con una base temporal en memoria (creará solicitudes ficticias sin afectar la base de datos local):

```bash
PORT=39121 DB_PATH=:memory: npm start
```

Y, en otra terminal:

```bash
mkdir -p desktop/test-build
javac -encoding UTF-8 -cp desktop/dist/TechDeskDesktop.jar -d desktop/test-build desktop/tests/techdesk/SmokeTest.java
java -ea -cp "desktop/dist/TechDeskDesktop.jar:desktop/test-build" techdesk.SmokeTest http://localhost:39121
```

Detén el servidor de prueba con Ctrl+C al terminar. Los comandos de compilación y prueba de esta guía usan sintaxis de macOS/Linux; en Windows PowerShell se deben adaptar las variables de entorno y el separador del classpath (punto y coma). El comando habitual java -jar funciona también en Windows.
