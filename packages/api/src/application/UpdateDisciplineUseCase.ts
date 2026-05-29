import { DisciplineRepository } from '../domain/DisciplineRepository.js';
import { DisciplineValidator } from '../domain/services/DisciplineValidator.js';
import { DisciplineDTO, UpdateDisciplineRequest } from '@alentapp/shared';

export class UpdateDisciplineUseCase {
    constructor(
        private readonly disciplineRepository: DisciplineRepository,
        private readonly disciplineValidator: DisciplineValidator,
    ) {}

    async execute(id: string, data: UpdateDisciplineRequest): Promise<DisciplineDTO> {
        // 1. Verificar que la sanción exista
        const discipline = await this.disciplineRepository.findById(id);
        if (!discipline) {
            throw new Error('No existe una sanción con ese ID');
        }

        // 2. Si se manda reason, no puede estar vacío
        if (data.reason !== undefined) {
            this.disciplineValidator.validateReason(data.reason);
        }

        // 3. Si se mandan fechas, validar que end_date sea posterior a start_date
        const startDate = data.start_date ?? discipline.start_date;
        const endDate = data.end_date ?? discipline.end_date;
        this.disciplineValidator.validateDateRange(startDate, endDate);

        // 4. Persistir los cambios
        return await this.disciplineRepository.update(id, data);
    }
}
