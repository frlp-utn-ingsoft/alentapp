---
id: 5001
estado: Revision
autor: Agustín Manrique
fecha: 2026-05-03
titulo: Alta de Sanción Disciplinaria (Crear)
---

# TDD-5001: Alta de Sanción Disciplinaria (Crear)

## Contexto de Negocio (PRD)

### Objetivo

Centralizar el registro de sanciones disciplinarias aplicadas a socios, especificando el motivo, el período de vigencia y si implica una suspensión total, de modo que el sistema mantenga un historial auditado de las medidas aplicadas por el club.

### User Persona

- Nombre: Personal del Club (Administrativo).
- Necesidad: Registrar sanciones disciplinarias indicando el motivo, las fechas de vigencia y si el socio queda totalmente suspendido o con una restricción parcial, sin perder el historial de medidas anteriores.

### Criterios de Aceptación

- El sistema debe validar que `end_date` sea estrictamente posterior a `start_date` (regla de negocio del TP integrador).
- El sistema debe validar que el socio referenciado (`member_id`) exista en el sistema.
- El campo `reason` no puede estar vacío; una sanción sin motivo no aporta al historial.
- La sanción debe crearse con `deleted_at` en `null` por defecto (registro activo).
- Al finalizar, el sistema debe devolver la sanción creada con su `id` (UUID) y los campos guardados.

## Diseño Técnico (RFC)

### Modelo de Datos

Se definirá la entidad `Discipline` con las siguientes propiedades y restricciones:

- `id`: Identificador único universal (UUID), clave primaria.
- `reason`: Cadena de texto obligatoria, no vacía; describe el motivo de la sanción.
- `start_date`: Fecha de inicio de la vigencia de la sanción (`@db.Date`).
- `end_date`: Fecha de fin de la vigencia; debe ser estrictamente posterior a `start_date` (`@db.Date`).
- `is_total_suspension`: Booleano; `true` indica suspensión total, `false` indica restricción parcial. Por defecto `false`.
- `deleted_at`: Fecha/hora de baja lógica; `null` mientras la sanción esté activa, valor = momento de baja (ver TDD-5003).
- `member_id`: UUID del socio sancionado (FK → `Member.id`).

### Contrato de API (@alentapp/shared)

Definiremos los tipos en el paquete compartido para asegurar sincronización entre frontend y backend:

- Endpoint: `POST /api/v1/disciplines`
- Request Body (CreateDisciplineRequest):

```ts
{
    reason: string;               // not empty
    start_date: string;           // YYYY-MM-DD
    end_date: string;             // YYYY-MM-DD
    is_total_suspension: boolean; // true: suspensión total, false: restricción parcial
    member_id: string;
}
```

- Respuesta exitosa: `201 Created` con el cuerpo de la sanción persistida (incluye `id` generado).

### Componentes de Arquitectura Hexagonal

1. **Puerto:** `DisciplineRepository` (interfaz en dominio: `save(discipline: Discipline)`).
2. **Puerto adicional:** `MemberRepository` (reutilizado: `findById(id: string)` para verificar existencia del socio).
3. **Caso de uso:** `CreateDisciplineUseCase` (valida reglas de negocio y delega en los repositorios).
4. **Adaptador de salida:** `PostgresDisciplineRepository` (implementación con Prisma).
5. **Adaptador de entrada:** `DisciplineController` (ruta HTTP POST, mapeo de errores a códigos HTTP).

## Casos de Borde y Errores

| Escenario                              | Resultado Esperado                                                              | Código HTTP               |
| -------------------------------------- | ------------------------------------------------------------------------------- | ------------------------- |
| end_date igual o anterior a start_date | Mensaje: "La fecha de fin debe ser posterior a la de inicio"                    | 400 Bad Request           |
| member_id inexistente                  | Mensaje: "No existe un socio con ese ID"                                        | 404 Not Found             |
| reason vacío                           | Mensaje: "El motivo de la sanción no puede estar vacío"                         | 400 Bad Request           |
| Datos faltantes                        | Mensaje: "Los campos reason, start_date, end_date y member_id son obligatorios" | 400 Bad Request           |
| Error de conexión a DB                 | Mensaje: "Error interno, reintente más tarde"                                   | 500 Internal Server Error |

## Plan de Implementación

1. Agregar modelo `Discipline` al esquema de Prisma y ejecutar migración.
2. Definir `DisciplineDTO` y `CreateDisciplineRequest` en `@alentapp/shared`.
3. Declarar el puerto `DisciplineRepository` en el dominio e implementar `PostgresDisciplineRepository`.
4. Implementar `CreateDisciplineUseCase` con las validaciones de negocio.
5. Exponer `POST /api/v1/disciplines` en `DisciplineController` y registrar la ruta en `app.ts`.
6. Crear formulario en el frontend para consumir el alta y mostrar confirmación de éxito.
