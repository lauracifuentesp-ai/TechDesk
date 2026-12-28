# Arquitectura de TechDesk

TechDesk es un sistema de gestión de soporte técnico para instituciones educativas. Se representa mediante el modelo C4 (contexto, contenedores y componentes), complementado por una vista de despliegue. El estilo implementado es cliente-servidor, con una API REST central y separación lógica en presentación, negocio y persistencia. El servidor es un único proceso Node.js, no una arquitectura de microservicios.

## Diagramas

### 1. Contexto del sistema
![Contexto del sistema](01_contexto.png)

Identifica los tres roles institucionales: solicitante, técnico de soporte y administrador. El sistema concentra la gestión y el seguimiento de solicitudes.

### 2. Contenedores
![Contenedores](02_contenedores.png)

La aplicación web, el programa de escritorio Java Swing y el cliente móvil consumen una API central mediante HTTP y JSON. El cliente Android contiene una WebView que carga la interfaz móvil servida por Node.js; la misma interfaz puede abrirse con Safari en iPhone. Los contenedores son unidades ejecutables o de almacenamiento según C4; no implican Docker. Los archivos estáticos de ambas interfaces web se sirven desde el mismo proceso Node.js. La base de datos SQLite reside exclusivamente en el servidor. El APK requiere conectividad con el servidor.

### 3. Componentes del servidor
![Componentes](03_componentes.png)

- `src/server.js`: servidor HTTP, rutas, entrega de archivos estáticos, manejo de errores y delegación de operaciones.
- `src/service.js`: autenticación, sesiones, permisos, validación, registro, cambios de estado e historial. Ejecuta consultas SQL mediante la conexión inyectada al crear el servicio.
- `src/db.js`: inicialización de SQLite, utilidades de consultas, verificación y generación de hash de contraseña.
- `database/schema.sql`: esquema de usuarios, solicitudes e historial.

La separación es lógica: no existen servidores independientes por capa. La lógica del negocio todavía contiene consultas SQL, por lo que no se afirma que el acceso a datos esté encapsulado completamente ni que se implemente arquitectura hexagonal.

### 4. Despliegue
![Despliegue](04_despliegue.png)

En la demostración local, el servidor Node.js, SQLite, el cliente web y el ejecutable de escritorio se usan en el Mac. El iPhone accede a la interfaz móvil por la red Wi-Fi de confianza. En una prueba separada, GitHub Actions ejecuta un emulador Android, instala el APK real y valida el flujo contra una API de prueba con SQLite en memoria; no utiliza la base de datos de la demostración local.

## Evidencia y alcance

El archivo original de evidencia se conserva sin modificar en `evidencias/android/Evidencias-APK-Android.zip` (desde la raíz del repositorio). El resultado JSON indica instalación exitosa del APK, autenticación, consulta, registro de solicitud visible desde la API del administrador e historial. Las capturas 03 y 04 son idénticas: la 04 no constituye evidencia independiente del formulario. Se probó Android en emulador, no en un teléfono Android físico. La comprobación en iPhone corresponde al cliente móvil web, no a un paquete nativo iOS.

Para producción queda pendiente endurecer la seguridad, desplegar mediante HTTPS y evaluar concurrencia y escalabilidad. Esta versión está orientada a una demostración académica con usuarios y datos ficticios.

## Fuentes editables

Cada imagen PNG tiene una versión SVG y su fuente editable en Graphviz DOT, dentro de `fuentes/`. Para regenerar una imagen con Graphviz:

```bash
dot -Tpng -Gdpi=180 fuentes/01_contexto.dot -o 01_contexto.png
```

Para el informe IEEE, conviene insertar las figuras de contenedores, componentes y despliegue a ancho completo si resultan pequeñas en una única columna. Los números de archivo no sustituyen la numeración definitiva de figuras del documento.
