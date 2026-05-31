---
id: 5003
estado: Revision
autor: Agustín Manrique
fecha: 2026-05-03
titulo: Baja de Sanción Disciplinaria (Eliminar)
---

# TDD-5003: Baja de Sanción Disciplinaria (Eliminar)

## Contexto de Negocio (PRD)

### Objetivo

Permitir dar de baja una sanción disciplinaria del sistema mediante **borrado lógico**: el registro de `Discipline` permanece en la base de datos (preservando el historial y la integridad referencial) pero deja de considerarse activo para consultas y operaciones normales.

### User Persona

- Nombre: Personal del Club (Administrativo).
- Necesidad: Dar de baja una sanción disciplinaria que ya no corresponde aplicar, sin perder el registro histórico de la medida tomada.

### Criterios de Aceptación

- El sistema debe validar que exista una sanción **activa** (`deleted_at` nulo) con ese `id` antes de darla de baja.
- El sistema debe aplicar **borrado lógico**: asignar la fecha/hora actual a `deleted_at`; el registro se mantiene en la base de datos.
- La respuesta HTTP de éxito debe ser `204 No Content`.

## Diseño Técnico (RFC)

### Modelo de Datos

Se agrega el campo de baja lógica a la entidad `Discipline`:

- `deleted_at`: `DateTime?`; `null` = sanción activa, valor = momento en que fue dada de baja. No se elimina físicamente la fila.

### Contrato de API (@alentapp/shared)

No se envía cuerpo en la petición HTTP.

- Endpoint: `DELETE /api/v1/disciplines/:id`
- Request Body: ninguno.
- Response: `204 No Content` en caso de éxito.

### Componentes de Arquitectura Hexagonal

1. **Puerto:** `DisciplineRepository` (métodos `findActiveById(id: string)` y `softDelete(id: string)`).
2. **Caso de uso:** `DeleteDisciplineUseCase` (verifica que la sanción exista y esté activa; ejecuta `softDelete`).
3. **Adaptador de salida:** `PostgresDisciplineRepository` (actualización de `deleted_at` a `now()` con Prisma; no se ejecuta `delete` físico).
4. **Adaptador de entrada:** `DisciplineController` (ruta HTTP DELETE, respuesta 204, mapeo de errores a códigos HTTP).

## Casos de Borde y Errores

| Escenario                          | Resultado Esperado                                 | Código HTTP               |
| ---------------------------------- | -------------------------------------------------- | ------------------------- |
| Sanción inexistente o ya dada de baja | Mensaje: "No existe una sanción con ese ID"     | 404 Not Found             |
| Baja exitosa                       | Respuesta vacía                                    | 204 No Content            |
| Error de conexión a DB             | Mensaje: "Error interno, reintente más tarde"      | 500 Internal Server Error |

## Plan de Implementación

1. Agregar campo `deleted_at` al modelo `Discipline` en Prisma y ejecutar migración. Ajustar consultas de listado y alta para filtrar `deleted_at IS NULL`.
2. Agregar método `softDelete(id)` al puerto `DisciplineRepository` e implementarlo en `PostgresDisciplineRepository`.
3. Implementar `DeleteDisciplineUseCase`.
4. Crear el endpoint `DELETE /api/v1/disciplines/:id` en `DisciplineController` y registrarlo en `app.ts`.
4. En el frontend, agregar confirmación antes de ejecutar la baja y refrescar el listado al finalizar.
