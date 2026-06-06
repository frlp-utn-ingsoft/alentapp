---
id: 5002
estado: Revision
autor: Agustín Manrique
fecha: 2026-05-03
titulo: Modificación de Sanción Disciplinaria (Actualizar)
---

# TDD-5002: Modificación de Sanción Disciplinaria (Actualizar)

## Contexto de Negocio (PRD)

### Objetivo

Permitir al personal del club corregir o ajustar los datos de una sanción disciplinaria ya registrada, como el motivo, las fechas de vigencia o el tipo de suspensión, manteniendo las mismas reglas de validación que en la creación.

### User Persona

- Nombre: Personal del Club (Administrativo).
- Necesidad: Corregir datos de una sanción disciplinaria ya registrada en el sistema, por ejemplo ajustar las fechas de vigencia o actualizar el motivo, sin necesidad de dar de baja y volver a crear el registro.

### Criterios de Aceptación

- El sistema debe validar que la sanción a modificar exista y esté activa (`deleted_at` nulo).
- El sistema debe permitir actualizar uno, varios o todos los campos permitidos: `reason`, `start_date`, `end_date`, `is_total_suspension` (actualización parcial).
- Si se modifican las fechas, `end_date` debe seguir siendo estrictamente posterior a `start_date`.
- Si se modifica `reason`, no puede quedar vacío.
- Si la edición es correcta, debe retornar los datos de la sanción actualizados.

## Diseño Técnico (RFC)

### Modelo de Datos

Sin cambios estructurales respecto al alta (TDD-5001): se actualizan columnas existentes de `Discipline`. No se requiere nueva migración.

### Contrato de API (@alentapp/shared)

Se utilizará el paquete compartido para definir el cuerpo de la petición. Todos los campos son opcionales ya que se trata de una actualización parcial (igual que en socios, `PUT /api/v1/socios/:id`).

- Endpoint: `PUT /api/v1/disciplines/:id`
- Request Body (UpdateDisciplineRequest):

```ts
{
    reason?: string;               // not empty
    start_date?: string;           // YYYY-MM-DD
    end_date?: string;             // YYYY-MM-DD
    is_total_suspension?: boolean; // true: suspensión total, false: restricción parcial
}
```

- Respuesta exitosa: `200 OK` con el cuerpo de la sanción actualizada.

### Componentes de Arquitectura Hexagonal

1. **Puerto:** `DisciplineRepository` (métodos `findActiveById(id: string)` y `update(id: string, data: UpdateDisciplineRequest)`).
2. **Servicio de dominio:** `DisciplineValidator` (reutilización de las reglas de validación de fechas y presencia de motivo definidas en TDD-5001).
3. **Caso de uso:** `UpdateDisciplineUseCase` (verifica existencia, aplica validaciones y persiste los cambios parciales).
4. **Adaptador de salida:** `PostgresDisciplineRepository` (actualización con Prisma sin modificar `deleted_at`).
5. **Adaptador de entrada:** `DisciplineController` (ruta HTTP PUT, extrae `id` de la URL y mapea excepciones a códigos HTTP).

## Casos de Borde y Errores

| Escenario                              | Resultado Esperado                                           | Código HTTP               |
| -------------------------------------- | ------------------------------------------------------------ | ------------------------- |
| Sanción inexistente o dada de baja     | Mensaje: "No existe una sanción con ese ID"                  | 404 Not Found             |
| end_date igual o anterior a start_date | Mensaje: "La fecha de fin debe ser posterior a la de inicio" | 400 Bad Request           |
| reason vacío                           | Mensaje: "El motivo de la sanción no puede estar vacío"      | 400 Bad Request           |
| Ningún campo enviado                   | Mensaje: "No hay datos para actualizar"                      | 400 Bad Request           |
| Error de conexión a DB                 | Mensaje: "Error interno, reintente más tarde"                | 500 Internal Server Error |

## Plan de Implementación

1. Definir `UpdateDisciplineRequest` en `@alentapp/shared`.
2. Ampliar `DisciplineRepository` y `PostgresDisciplineRepository` con los métodos `findActiveById` y `update`.
3. Implementar `UpdateDisciplineUseCase` reutilizando las validaciones del dominio.
4. Crear la ruta `PUT /api/v1/disciplines/:id` en `DisciplineController` y registrarla en `app.ts`.
5. Consumir el endpoint desde el frontend y reutilizar el formulario de alta para la edición.
