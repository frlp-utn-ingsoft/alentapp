import { DisciplineRepository } from '../domain/DisciplineRepository.js';
import { MemberRepository } from '../domain/MemberRepository.js';
import { DisciplineValidator } from '../domain/services/DisciplineValidator.js';
import { DisciplineDTO, CreateDisciplineRequest } from '@alentapp/shared';

export class CreateDisciplineUseCase {
    constructor(
        private readonly disciplineRepository: DisciplineRepository,
        private readonly memberRepository: MemberRepository,
        private readonly disciplineValidator: DisciplineValidator,
    ) {}

    async execute(data: CreateDisciplineRequest): Promise<DisciplineDTO> {
        // 1. Validar que los campos obligatorios estén presentes
        if (
            data.reason === undefined ||
            data.start_date === undefined ||
            data.end_date === undefined ||
            data.member_id === undefined
        ) {
            throw new Error('Los campos reason, start_date, end_date y member_id son obligatorios');
        }

        // 2. Validaciones de negocio (motivo y fechas)
        this.disciplineValidator.validateReason(data.reason);
        this.disciplineValidator.validateDateRange(data.start_date, data.end_date);

        // 3. Validar que el socio exista
        const member = await this.memberRepository.findById(data.member_id);
        if (!member) {
            throw new Error('No existe un socio con ese ID');
        }

        // 4. Persistir la sanción
        return await this.disciplineRepository.save(data);
    }
}
