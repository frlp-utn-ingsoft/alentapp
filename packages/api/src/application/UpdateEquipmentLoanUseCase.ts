import { EquipmentLoanRepository } from '../domain/EquipmentLoanRepository.js';
import { EquipmentLoanValidator } from '../domain/services/EquipmentLoanValidator.js';
import { EquipmentLoanDTO, UpdateEquipmentLoanRequest } from '@alentapp/shared';

export class UpdateEquipmentLoanUseCase {
    constructor(
        private readonly equipmentLoanRepo: EquipmentLoanRepository,
        private readonly validator: EquipmentLoanValidator
    ) {}

    async execute(id: string, data: UpdateEquipmentLoanRequest): Promise<EquipmentLoanDTO> {
        // 1. Validaciones
        await this.validator.validateCanUpdate(id);

        if (!data.status) {
            throw new Error('El estado es requerido');
        }

        let dueDate: string | undefined = undefined;
        if (data.status === 'Devuelto' || data.status === 'Dañado' || data.status === 'Cancelado') {
            dueDate = new Date().toISOString();
        }

        // 2. Persistencia
        return this.equipmentLoanRepo.updateStatus(id, data.status, dueDate);
    }
}