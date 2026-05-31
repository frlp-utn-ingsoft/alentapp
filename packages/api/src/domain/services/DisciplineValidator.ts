export class DisciplineValidator {
    validateReason(reason: string): void {
        if (!reason || reason.trim() === '') {
            throw new Error('El motivo de la sanción no puede estar vacío');
        }
    }

    validateDateRange(startDate: string, endDate: string): void {
        if (new Date(endDate) <= new Date(startDate)) {
            throw new Error('La fecha de fin debe ser posterior a la de inicio');
        }
    }
}
