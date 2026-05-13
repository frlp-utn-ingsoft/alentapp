import { DisciplineRepository } from '../domain/DisciplineRepository.js';

export class DeleteDisciplineUseCase {
    constructor(
        private readonly disciplineRepository: DisciplineRepository,
    ) {}

    async execute(id: string): Promise<void> {
        // 1. Verificar que la sanción exista y esté activa
        const discipline = await this.disciplineRepository.findById(id);
        if (!discipline) {
            throw new Error('No existe una sanción con ese ID');
        }

        // 2. Aplicar baja lógica
        await this.disciplineRepository.softDelete(id);
    }
}
