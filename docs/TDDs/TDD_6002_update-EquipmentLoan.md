
---
**id:** 6002
**Autor:** Dieguez Matias
**Fecha:** 2026-05-02
**Estado:** Revision
**Titulo:** Devolucion de Equipamento
---

# TDD-6002: Devolucion de Equipamiento

---

## 1. Contexto de Negocio

### 1.1 Objetivo

Permitir la modificación de un préstamo de equipamiento ya registrado, principalmente para actualizar su estado o corregir información operativa, manteniendo la trazabilidad del préstamo.


### 1.2 User Personas

- Nombre: Personal del Club (empleado/administrativo)
- Necesidad: Corregir o actualizar el estado de un préstamo ya creado (ej: marcar devolución, daño o ajustes administrativos)

### 1.3 Criterios de Aceptacion

- Como personal del club, quiero modificar un préstamo para actualizar su estado.
- Como sistema, quiero validar que el préstamo exista antes de modificarlo.
- Como sistema, quiero permitir cambiar el estado del préstamo entre: Prestado → Devuelt / Dañado
- Como sistema, quiero impedir modificaciones sobre préstamos inexistentes.
- Como personal administrativo, querio que la fecha `due_Date` se carge automaticamente al realizar la operacion.
- Como personal del club, quiero guardar un registro de los prestamos devuelto o cuyo equipo fuera dañado.

---

## 2. Diseño Tecnico

### 2.1 Modelo de Dominio

```ts
interface EquipmentLoan {
    id: string;
    item_name: string;
    loan_Date: Date;
    due_Date?: Date;
    status: "Prestado" | "Devuelto" | "Dañado" | "Cancelado";
    member_id: String;
}
```

### 2.2 Contrato de API (@alentapp/shared)

Se definirán los tipos en el paquete compartido:

- Endpoint: PATCH /api/v1/equipment-loans/:id/status

- Request Body (UpdateEquipmentLoanRequest):

```ts
{
    status?: "Devuelto" | "Dañado" | "Cancelado";

}
```

---

## 3. Arquitectura y Flujo

### 3.1 Definición del Puerto (Repository Interface)

Se define el contrato que la capa de dominio requiere para interactuar con la persistencia de préstamos de equipamiento:

```ts
export interface EquipmentLoanRepository {
  findById(id: string): Promise<EquipmentLoan | null>;
  updateStatus(loan: EquipmentLoan): Promise<EquipmentLoan>;
  findAll(): Promise<EquipmentLoanDTO[]>;
}
```

### 3.2 Logica de Caso de Uso

Describir paso a paso qué hace el sistema al recibir una petición para modificar un préstamo de equipamiento:

1. Buscar préstamo.
2. Si no existe → 404.
3. Validar estado actual:
    - Si ya está Prestado o Dañado → no permitir cambios críticos.
4. Aplicar cambios:
    - Actualizar status.
    - Si pasa a Prestado o Dañado → setear due_Date.
5. Persistir cambios.
6. Retornar préstamo actualizado.

---

## 4. Casos de Bordes y Errores

| Escenario                              | Resultado Esperado                                                  | Código HTTP              |
|----------------------------------------|---------------------------------------------------------------------|--------------------------|
| Prestamo inexistente                   | Mensaje: "Prestamo no encontrado"                                   | 404 Not Found            |
| Estado inválido                        | Mensaje: "Estado inválidos"                                         | 400 Bad Request          |
| Error de conexión a base de datos      | Mensaje: "Error interno, reintente más tarde"                       | 500 Internal Server Error|
| Error inesperado del servidor          | Mensaje: "Error interno, reintente más tarde"                       | 500 Internal Server Error|
| Prestamo cancelado                     | Mensaje: "Prestamo modificado correctamente"                        | 200 OK                   |

---

## 5. Observaciones

- **Uso de estado Cancelado:** Se recomienda diferenciar cancelación de devolución real para evitar confusión entre errores administrativos y uso efectivo del equipamiento.
- **Consistencia de estados:** Un préstamo en estado Prestado o Dañado se considera cerrado, por lo que no permite modificaciones posteriores.

---