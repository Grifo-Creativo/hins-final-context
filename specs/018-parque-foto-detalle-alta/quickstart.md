# Quickstart: validación de la feature 018

## Prerrequisitos

- Backend corriendo y `.env` configurado (igual que spec 016).
- Usuario HINS Admin (o AGC) y otro de un rol sin edición (ej. dueño GDD).
- Un parque GDD y uno GDCV existentes; imágenes de prueba: JPG < 5 MB, PNG > 5 MB, un `.gif`.

## Comandos

```bash
npm test          # vitest: nuevo-proyecto, parqueToDetalleItems, subirFotoParque, createProyectoAction
npm run lint
npm run build
npm run dev
```

## Escenarios

### 1. Foto desde la tarjeta (US1)

1. Como HINS Admin abrir `/gdd/performance` → ver botón cámara arriba a la derecha de la foto.
2. Pulsarlo → modal "Foto del parque" con subtítulo con el nombre del parque; "Aplicar" deshabilitado; no hay "Quitar foto".
3. Elegir el `.gif` → error de formato; PNG > 5 MB → "La foto supera los 5 MB."; "Aplicar" sigue deshabilitado.
4. Elegir el JPG → preview cambia; "Aplicar" habilitado → aplicar → modal cierra, aviso "Foto actualizada", tarjeta muestra la foto nueva.
5. Ir a `/main` → el proyecto muestra la foto nueva.
6. Repetir eligiendo JPG y pulsar "Cancelar" → la foto no cambia.
7. Como dueño GDD → no aparece la cámara.

### 2. Detalle → Editar (US2)

1. Pulsar "Detalle" bajo las métricas → modal con nombre + badge y los 5 datos; vacíos como "—".
2. "Cerrar" → cierra. Reabrir → "Editar" → se abre "Editar datos del parque" precargado.
3. Cambiar capacidad, guardar → reabrir "Detalle" → valor actualizado.
4. Como dueño GDD → modal solo con "Cerrar".
5. Repetir 1–3 en `/gdcv/performance`.

### 3. Alta con potencia e inicio (US3)

1. En `/main` → "Nuevo Proyecto": orden Nombre, Ubicación, Tipo, Potencia instalada (kWp, "Ej: 1.250"), Inicio de operaciones (mes/año actuales), N° de Medidor (GDD).
2. Potencia vacía, "abc" o "0" → "Crear" deshabilitado / error junto al campo.
3. Cargar "1.250", Mayo 2026, GDD con medidor → "Crear" → modal cierra.
4. Abrir el parque nuevo → tarjeta: Capacidad Instalada 1.250 kWp, Fecha de Inicio mayo de 2026; "Detalle" muestra "Mayo 2026".
5. Cerrar y reabrir el modal → campos vacíos, mes/año actuales.

### 4. Accesibilidad

- Recorrer con Tab: cámara, modal Foto (Seleccionar → Cancelar → Aplicar), Detalle (Cerrar/Editar), selectores mes/año del alta. Escape cierra cada modal.
