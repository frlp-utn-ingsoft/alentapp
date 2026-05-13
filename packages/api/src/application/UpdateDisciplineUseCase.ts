import { DisciplineRepository } from '../domain/DisciplineRepository.js';
import { DisciplineDTO, UpdateDisciplineRequest } from '@alentapp/shared';

export class UpdateDisciplineUseCase {
    constructor(
        private readonly disciplineRepository: DisciplineRepository,
    ) {}

    async execute(id: string, data: UpdateDisciplineRequest): Promise<DisciplineDTO> {
        // 1. Verificar que la sanción exista
        const discipline = await this.disciplineRepository.findById(id);
        if (!discipline) {
            throw new Error('No existe una sanción con ese ID');
        }

        // 2. Si se manda reason, no puede estar vacío
        if (data.reason !== undefined && data.reason.trim() === '') {
            throw new Error('El motivo de la sanción no puede estar vacío');
        }

        // 3. Si se mandan fechas, validar que end_date sea posterior a start_date
        const startDate = data.start_date ? new Date(data.start_date) : new Date(discipline.start_date);
        const endDate = data.end_date ? new Date(data.end_date) : new Date(discipline.end_date);
        if (endDate <= startDate) {
            throw new Error('La fecha de fin debe ser posterior a la de inicio');
        }

        // 4. Persistir los cambios
        return await this.disciplineRepository.update(id, data);
    }
}
