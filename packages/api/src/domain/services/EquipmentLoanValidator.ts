import { MemberRepository } from '../MemberRepository.js';
import { EquipmentLoanRepository } from '../EquipmentLoanRepository.js';

export class EquipmentLoanValidator {
    constructor(
        private readonly memberRepo: MemberRepository,
        private readonly equipmentLoanRepo: EquipmentLoanRepository
    ) {}

    async validateMemberCanBorrow(memberId: string): Promise<void> {
        if (!memberId) {
            throw new Error('El ID del socio es requerido');
        }
        const member = await this.memberRepo.findById(memberId);
        if (!member) {
            throw new Error('No existe un socio con ese ID');
        }

        if (member.category === 'Cadete') {
            throw new Error('Los socios Cadete tienen prohibido solicitar material');
        }

        if (member.category !== 'Pleno' && member.category !== 'Honorario') {
            throw new Error('Solo los socios Pleno o Honorario pueden solicitar préstamos');
        }
    }

    async validateLoanExists(id: string): Promise<void> {
        const loan = await this.equipmentLoanRepo.findById(id);
        if (!loan) {
            throw new Error('No existe un préstamo con ese ID');
        }
    }

    async validateCanUpdate(id: string): Promise<void> {
        const loan = await this.equipmentLoanRepo.findById(id);
        if (!loan) throw new Error('No existe un préstamo con ese ID');

        if (loan.status === 'Devuelto' || loan.status === 'Dañado' || loan.status === 'Cancelado') {
            throw new Error('El préstamo ya está cerrado y no puede modificarse');
        }
    }
    

    async validateCanCancel(id: string): Promise<void> {
        const loan = await this.equipmentLoanRepo.findById(id);
        if (!loan) throw new Error('No existe un préstamo con ese ID');

        if (loan.status === 'Devuelto' || loan.status === 'Dañado') {
            throw new Error('No se puede cancelar un préstamo que ya fue devuelto o está dañado');
        }
        
        if (loan.status === 'Cancelado') {
            throw new Error('El préstamo ya se encuentra cancelado');
        }
    }    
}
