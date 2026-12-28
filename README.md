# TechDesk – Sistema de Gestión de Soporte Técnico

**Versión 0.1.0 — Primera etapa del proyecto ACA.**

TechDesk permite registrar y gestionar solicitudes de soporte tecnológico dentro de una institución educativa. La versión actual incluye una aplicación web funcional, una API REST y una base de datos SQLite. Las aplicaciones instalables de escritorio y móvil se desarrollarán en las próximas etapas. Este repositorio todavía no constituye la entrega final de tres entornos.

## Requisitos

- Node.js 22.13 o posterior (se recomienda Node.js 24).
- Un navegador moderno.
- No requiere instalar dependencias de npm, un servidor de base de datos adicional ni crear una cuenta externa.

## Ejecutar

1. Descomprime la carpeta de TechDesk.
2. Abre la carpeta TechDesk en Visual Studio Code o en la terminal.
3. Ejecuta `node --version` para comprobar que Node.js está instalado.
4. Ejecuta `npm start`.
5. Abre **http://localhost:3000** en tu navegador.
6. Usa una de las cuentas de demostración. Deja la terminal abierta durante las pruebas. Para detener el servidor usa Ctrl+C.

## Usuarios simulados

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@techdesk.test | DemoAdmin123 |
| Técnico | tecnico@techdesk.test | DemoTec123 |
| Solicitante | docente@techdesk.test | DemoDoc123 |

Son cuentas exclusivas de demostración. No utilices datos personales o reales. La base de datos se crea automáticamente en `data/techdesk.sqlite` al iniciar por primera vez, con tres casos ficticios. Los cambios se conservan al reiniciar. Las sesiones expiran en ocho horas o cuando se reinicia el servidor. No publicar la aplicación en Internet sin incorporar HTTPS, gestión de cuentas y contraseñas, protección contra intentos repetidos de acceso y controles de seguridad adicionales.

## Funcionalidades

- Acceso por usuario y rol.
- Creación de solicitudes con asunto, descripción, categoría, ubicación y prioridad.
- Consulta y filtros por estado, prioridad y texto.
- Asignación a un técnico y gestión de estados.
- Historial de seguimiento y notas.
- Indicadores de solicitudes y persistencia en la base de datos.

## Estructura

- `web/`: presentación web (HTML, CSS y JavaScript).
- `src/server.js`: servidor HTTP, rutas de la API REST y entrega de archivos web.
- `src/service.js`: reglas de negocio, sesión, autorización, registro y gestión.
- `src/db.js`: acceso a datos y generación inicial de datos de demostración.
- `database/schema.sql`: definición de tablas y relaciones.
- `tests/`: prueba automatizada del flujo integrado de API.
- `data/`: base de datos generada (no se incluye una copia con datos privados).

## Arquitectura preliminar

Cliente-servidor con tres capas: presentación, lógica de negocio y persistencia. Se utiliza una API REST central para permitir la futura integración de clientes de escritorio y móvil. La base de datos SQLite funciona en el servidor, no individualmente en cada cliente.

## API principal

| Método | Ruta | Uso |
| --- | --- | --- |
| POST | /api/login | Autenticación |
| POST | /api/logout | Eliminar sesión |
| GET | /api/me | Perfil autenticado |
| GET | /api/tickets | Consultar solicitudes según rol |
| POST | /api/tickets | Registrar solicitud |
| GET | /api/tickets/:id | Consulta e historial |
| PATCH | /api/tickets/:id | Actualizar estado, prioridad y asignación |
| GET | /api/technicians | Consultar técnicos |
| GET | /api/health | Estado del servidor |

Las rutas protegidas requieren el encabezado `Authorization: Bearer <token>`. Las solicitudes y respuestas usan JSON.

## Pruebas

Ejecuta `npm test` para verificar el flujo integrado de autenticación, permisos, creación, asignación, cambio de estado, historial y cierre de sesión. La prueba usa una base de datos independiente en memoria.

## Pendientes para la entrega final

- Ejecutable del software de escritorio.
- Instalador o paquete móvil.
- Pruebas de interacción real en los tres entornos.
- Diagramas del sistema y despliegue.
- Repositorio con permisos de lectura y video de sustentación.
