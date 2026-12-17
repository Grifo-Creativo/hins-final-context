# Research: Tarifas por parque y horarios precargados

Fuente del contrato: repositorio backend, rama `CamposNuevos`, `specs/027-tarifas-por-parque/` y `docs/openapi.json` (cambios sin confirmar).

## 1. Dónde se administra el catálogo del parque
- **Decision**: en la página existente `/{gdd,gdc,gdcv}/tarifas`, sección "Tarifas del parque" arriba del esquema.
- **Rationale**: el catálogo es requisito del esquema; SC-004 pide no salir de la sección.
- **Alternatives**: ruta `/tarifas/catalogo` (más navegación); pestañas (estado extra sin necesidad).

## 2. Reutilizar el CRUD genérico
- **Decision**: `EntityCrudView` + `tarifaConfig(parqueId)` como fábrica; nuevo prop `readOnly` para AGC (sin botón crear ni columna de acciones).
- **Alternatives**: tabla propia de solo lectura para AGC (duplica columnas, contra principio IV).

## 3. Dos listas paginadas en una página
- **Decision**: el catálogo usa `?page` (lo fija `PaginationControls`); el historial de esquemas pasa a `?esquemasPage`.
- **Rationale**: cambio de una línea en cada extremo; no toca el componente compartido.

## 4. Obtención de bandas desde el diálogo (cliente)
- **Decision**: Server Action `getBandasAction(parqueId, fecha)`, invocada al abrir el diálogo en modo crear y al cambiar "vigente desde" con fecha válida.
- **Rationale**: principio II; la fecha elegida puede caer en otro esquema.
- **Alternatives**: cargar en el Server Component (no sigue la fecha del formulario ni sirve al diálogo de socio); Route Handler (más código, mismo efecto).
- **Reglas**: solo se aplica si el usuario no tocó ningún horario; una respuesta vieja se descarta; "Crear" queda deshabilitado mientras carga, porque enviar horas vacías haría que el backend aplique las habituales y no las del parque.

## 5. Socio con esquema propio
- **Decision**: si `efectivas.esquema.destino.tipo === "SOCIO"`, precargar las horas de las franjas efectivas; si no, las bandas del parque.
- **Rationale**: las bandas del backend son solo por parque.
- **Limitación**: sigue la "fecha de consulta" del panel, no el "vigente desde" del formulario.

## 6. Errores 404 del backend
- **Hallazgo**: `apiFetch` convierte 404 en `null`. Un esquema con tarifa ajena al parque daría "El backend no devolvió el registro".
- **Decision**: las actions de crear esquema y tarifa devuelven un mensaje propio cuando reciben `null` (FR-011). Los 409 ya muestran el mensaje del backend.
- **Alternatives**: cambiar `apiFetch` (afecta toda la app).

## 7. Pantalla general
- **Decision**: borrar `app/main/tarifas/` y el ítem del menú; sin redirección.
- **Rationale**: su API deja de existir; principio V.

## 8. Horarios habituales en el frontend
- **Decision**: no hay constantes de horario; se ajusta el texto de ayuda del editor, que hoy promete "los habituales" al dejar vacío.
