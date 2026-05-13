import { DisciplineRepository } from '../domain/DisciplineRepository.js';
import { MemberRepository } from '../domain/MemberRepository.js';
import { DisciplineDTO, CreateDisciplineRequest } from '@alentapp/shared';

export class CreateDisciplineUseCase {
    constructor(
        private readonly disciplineRepository: DisciplineRepository,
        private readonly memberRepository: MemberRepository,
    ) {}

    async execute(data: CreateDisciplineRequest): Promise<DisciplineDTO> {
        // 1. Validar que reason no esté vacío
        if (!data.reason || data.reason.trim() === '') {
            throw new Error('El motivo de la sanción no puede estar vacío');
        }

        // 2. Validar que end_date sea estrictamente posterior a start_date
        if (new Date(data.end_date) <= new Date(data.start_date)) {
            throw new Error('La fecha de fin debe ser posterior a la de inicio');
        }

        // 3. Validar que el socio exista
        const member = await this.memberRepository.findById(data.member_id);
        if (!member) {
            throw new Error('No existe un socio con ese ID');
        }

        // 4. Persistir la sanción
        return await this.disciplineRepository.save(data);
    }
}
