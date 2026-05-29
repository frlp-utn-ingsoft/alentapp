import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CreateDisciplineUseCase } from './CreateDisciplineUseCase.js';
import { DisciplineRepository } from '../domain/DisciplineRepository.js';
import { MemberRepository } from '../domain/MemberRepository.js';
import { DisciplineValidator } from '../domain/services/DisciplineValidator.js';
import { CreateDisciplineRequest } from '@alentapp/shared';

describe('CreateDisciplineUseCase', () => {
    // Mock del repositorio de sanciones (aísla el test de la DB)
    const mockDisciplineRepo = {
        save: vi.fn(),
    } as unknown as DisciplineRepository;

    // Mock del repositorio de socios , con el find para validar que existe el socio cuando se va a cear la sancion
    const mockMemberRepo = {
        findById: vi.fn(),
    } as unknown as MemberRepository;

    // Mock del validator (las reglas DE NEGOCIO DE MI entidad estan ahora si en el validator, las movi del use case
    const mockValidator = {
        validateReason: vi.fn(),
        validateDateRange: vi.fn(),
    } as unknown as DisciplineValidator;

    const useCase = new CreateDisciplineUseCase(mockDisciplineRepo, mockMemberRepo, mockValidator);

    const validData: CreateDisciplineRequest = {
        reason: 'Conducta antideportiva',
        start_date: '2026-05-01',
        end_date: '2026-05-10',
        is_total_suspension: false,
        member_id: 'member-1',
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('debe crear una sanción exitosamente con datos válidos', async () => {
        vi.mocked(mockMemberRepo.findById).mockResolvedValueOnce({ id: 'member-1' } as any);
        vi.mocked(mockDisciplineRepo.save).mockResolvedValueOnce({ id: 'uuid-1', ...validData });

        const result = await useCase.execute(validData);

        // El use case debe delegar las reglas en el validator como me pidio rodri
        expect(mockValidator.validateReason).toHaveBeenCalledWith('Conducta antideportiva');
        expect(mockValidator.validateDateRange).toHaveBeenCalledWith('2026-05-01', '2026-05-10');
        // Debe chequear la existencia del socio y recien ahi se persiste la sancion 
        expect(mockMemberRepo.findById).toHaveBeenCalledWith('member-1');
        expect(mockDisciplineRepo.save).toHaveBeenCalledWith(validData);
        expect(result.id).toBe('uuid-1');
    });

    it('debe lanzar error si el socio no existe', async () => {
        vi.mocked(mockMemberRepo.findById).mockResolvedValueOnce(null);

        await expect(useCase.execute(validData)).rejects.toThrow('No existe un socio con ese ID');
        // Si el socio no existe, nunca debe llegar a persistir la sancion, no tiene sentido que me ponga a validar las reglas de negocio si estamos trabajando con un socio que NO EXISTE
        expect(mockDisciplineRepo.save).not.toHaveBeenCalled();
    });
});
