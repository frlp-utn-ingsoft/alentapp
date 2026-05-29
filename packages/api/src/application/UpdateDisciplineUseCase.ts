import { DisciplineRepository } from '../domain/DisciplineRepository.js';
import { DisciplineValidator } from '../domain/services/DisciplineValidator.js';
import { DisciplineDTO, UpdateDisciplineRequest } from '@alentapp/shared';

export class UpdateDisciplineUseCase {
    constructor(
        private readonly disciplineRepository: DisciplineRepository,
        private readonly disciplineValidator: DisciplineValidator,
    ) {}

    async execute(id: string, data: UpdateDisciplineRequest): Promise<DisciplineDTO> {
        // 1. Validar que haya al menos un campo para actualizar
        if (
            data.reason === undefined &&
            data.start_date === undefined &&
            data.end_date === undefined &&
            data.is_total_suspension === undefined
        ) {
            throw new Error('No hay datos para actualizar');
        }

        // 2. Verificar que la sanción exista
        const discipline = await this.disciplineRepository.findById(id);
        if (!discipline) {
            throw new Error('No existe una sanción con ese ID');
        }

        // 3. Si se manda reason, no puede estar vacío
        if (data.reason !== undefined) {
            this.disciplineValidator.validateReason(data.reason);
        }

        // 4. Si se mandan fechas, validar que end_date sea posterior a start_date
        const startDate = data.start_date ?? discipline.start_date;
        const endDate = data.end_date ?? discipline.end_date;
        this.disciplineValidator.validateDateRange(startDate, endDate);

        // 5. Persistir los cambios
        return await this.disciplineRepository.update(id, data);
    }
}
