import { EquipmentLoanRepository } from '../domain/EquipmentLoanRepository.js';
import { EquipmentLoanValidator } from '../domain/services/EquipmentLoanValidator.js';
import { EquipmentLoanDTO } from '@alentapp/shared';

export class CancelEquipmentLoanUseCase {
    constructor(
        private readonly equipmentLoanRepo: EquipmentLoanRepository,
        private readonly validator: EquipmentLoanValidator
    ) {}

    async execute(id: string): Promise<EquipmentLoanDTO> {
        await this.validator.validateCanCancel(id);

        return this.equipmentLoanRepo.updateStatus(id, 'Cancelado', new Date().toISOString());
    }
}