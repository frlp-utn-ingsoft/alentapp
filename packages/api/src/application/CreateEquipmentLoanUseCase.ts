import { EquipmentLoanRepository } from '../domain/EquipmentLoanRepository.js';
import { EquipmentLoanValidator } from '../domain/services/EquipmentLoanValidator.js';
import { EquipmentLoanDTO, CreateEquipmentLoanRequest } from '@alentapp/shared';

export class CreateEquipmentLoanUseCase {
    constructor(
        private readonly equipmentLoanRepo: EquipmentLoanRepository,
        private readonly validator: EquipmentLoanValidator
    ) {}

    async execute(data: CreateEquipmentLoanRequest): Promise<EquipmentLoanDTO> {
        // 1. Validaciones
        await this.validator.validateMemberCanBorrow(data.member_id);
        
        if (!data.item_name) {
            throw new Error('El nombre del ítem es requerido');
        }

        // 2. Persistencia
        return this.equipmentLoanRepo.save({
            item_name: data.item_name,
            member_id: data.member_id
        });
    }
}