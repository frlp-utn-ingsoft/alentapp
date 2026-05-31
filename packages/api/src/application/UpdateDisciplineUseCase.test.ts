import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UpdateDisciplineUseCase } from './UpdateDisciplineUseCase.js';
import { DisciplineRepository } from '../domain/DisciplineRepository.js';
import { DisciplineValidator } from '../domain/services/DisciplineValidator.js';
import { UpdateDisciplineRequest } from '@alentapp/shared';

describe('UpdateDisciplineUseCase', () => {
    // mockeo el repo así no toco la DB
    const mockDisciplineRepo = {
        findById: vi.fn(),
        update: vi.fn(),
    } as unknown as DisciplineRepository;

    // mockeo el validator: las reglas se testean aparte en DisciplineValidator.test.ts
    const mockValidator = {
        validateReason: vi.fn(),
        validateDateRange: vi.fn(),
    } as unknown as DisciplineValidator;

    const useCase = new UpdateDisciplineUseCase(mockDisciplineRepo, mockValidator);

    // sanción que ya existe en la "DB"
    const existingDiscipline = {
        id: 'discipline-1',
        reason: 'Motivo viejo',
        start_date: '2026-05-01',
        end_date: '2026-05-10',
        is_total_suspension: false,
        member_id: 'member-1',
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('debe actualizar la sanción si existe y los datos son válidos', async () => {
        const updateData: UpdateDisciplineRequest = {
            reason: 'Motivo actualizado',
            start_date: '2026-06-01',
            end_date: '2026-06-15',
        };

        vi.mocked(mockDisciplineRepo.findById).mockResolvedValueOnce(existingDiscipline);
        vi.mocked(mockDisciplineRepo.update).mockResolvedValueOnce({ ...existingDiscipline, ...updateData });

        const result = await useCase.execute('discipline-1', updateData);

        // primero chequea que exista, después valida y recién ahí persiste
        expect(mockDisciplineRepo.findById).toHaveBeenCalledWith('discipline-1');
        expect(mockValidator.validateReason).toHaveBeenCalledWith('Motivo actualizado');
        expect(mockValidator.validateDateRange).toHaveBeenCalledWith('2026-06-01', '2026-06-15');
        expect(mockDisciplineRepo.update).toHaveBeenCalledWith('discipline-1', updateData);
        expect(result.reason).toBe('Motivo actualizado');
    });

    it('debe lanzar error si la sanción no existe y no llega a persistir', async () => {
        vi.mocked(mockDisciplineRepo.findById).mockResolvedValueOnce(null);

        await expect(useCase.execute('no-existe', { reason: 'Algo' })).rejects.toThrow('No existe una sanción con ese ID');
        expect(mockDisciplineRepo.update).not.toHaveBeenCalled();
    });

    it('si solo mando una fecha, valida usando la otra que ya estaba guardada', async () => {
        // mando solo end_date: el use case completa con la start_date vieja de la DB
        vi.mocked(mockDisciplineRepo.findById).mockResolvedValueOnce(existingDiscipline);
        vi.mocked(mockDisciplineRepo.update).mockResolvedValueOnce({ ...existingDiscipline, end_date: '2026-05-20' });

        await useCase.execute('discipline-1', { end_date: '2026-05-20' });

        // valida con la start_date existente (2026-05-01) y la end_date nueva (2026-05-20)
        expect(mockValidator.validateDateRange).toHaveBeenCalledWith('2026-05-01', '2026-05-20');
        // como no mandé reason, no debe validarlo
        expect(mockValidator.validateReason).not.toHaveBeenCalled();
    });
});
