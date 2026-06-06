import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DeleteDisciplineUseCase } from './DeleteDisciplineUseCase.js';
import { DisciplineRepository } from '../domain/DisciplineRepository.js';

describe('DeleteDisciplineUseCase', () => {
    // mockeo el repo así no toco la DB. findById me dice si existe y está activa, softDelete hace la baja lógica
    const mockDisciplineRepo = {
        findById: vi.fn(),
        softDelete: vi.fn(),
    } as unknown as DisciplineRepository;

    const useCase = new DeleteDisciplineUseCase(mockDisciplineRepo);

    const existingDiscipline = {
        id: 'discipline-1',
        reason: 'Conducta antideportiva',
        start_date: '2026-05-01',
        end_date: '2026-05-10',
        is_total_suspension: false,
        member_id: 'member-1',
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('debe dar de baja la sanción si existe (borrado lógico)', async () => {
        vi.mocked(mockDisciplineRepo.findById).mockResolvedValueOnce(existingDiscipline);

        await useCase.execute('discipline-1');

        // chequea que exista y recién ahí hace la baja lógica, no la borra de verdad
        expect(mockDisciplineRepo.findById).toHaveBeenCalledWith('discipline-1');
        expect(mockDisciplineRepo.softDelete).toHaveBeenCalledWith('discipline-1');
    });

    it('debe lanzar error si la sanción no existe y no llega a borrar', async () => {
        vi.mocked(mockDisciplineRepo.findById).mockResolvedValueOnce(null);

        await expect(useCase.execute('no-existe')).rejects.toThrow('No existe una sanción con ese ID');
        expect(mockDisciplineRepo.softDelete).not.toHaveBeenCalled();
    });
});
