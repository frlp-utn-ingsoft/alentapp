import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CancelEquipmentLoanUseCase } from './CancelEquipmentLoanUseCase.js';
import { EquipmentLoanRepository } from '../domain/EquipmentLoanRepository.js';
import { EquipmentLoanValidator } from '../domain/services/EquipmentLoanValidator.js';
import { EquipmentLoanDTO } from '@alentapp/shared';

describe('CancelEquipmentLoanUseCase', () => {
    // 1. Creamos Mocks de nuestras dependencias (Puertos y Servicios)
    const mockEquipmentLoanRepo = {
        save: vi.fn(),
        findById: vi.fn(),
        updateStatus: vi.fn(),
        findAll: vi.fn(),
    } as unknown as EquipmentLoanRepository;

    const mockEquipmentLoanValidator = {
        validateMemberCanBorrow: vi.fn(),
        validateLoanExists: vi.fn(),
        validateCanUpdate: vi.fn(),
        validateCanCancel: vi.fn(),
    } as unknown as EquipmentLoanValidator;

    // 2. Instanciamos el caso de uso inyectando los mocks
    const useCase = new CancelEquipmentLoanUseCase(mockEquipmentLoanRepo, mockEquipmentLoanValidator);

    beforeEach(() => {
        vi.clearAllMocks();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('debe cancelar un préstamo de equipo de forma exitosa si pasa las validaciones', async () => {
        const mockId = 'loan-uuid';
        const systemTime = new Date('2026-05-25T12:00:00.000Z');
        vi.setSystemTime(systemTime);

        // Simulamos que la validación para cancelar pasa sin problemas
        vi.mocked(mockEquipmentLoanValidator.validateCanCancel).mockResolvedValue(undefined);

        const mockUpdatedLoan: EquipmentLoanDTO = {
            id: mockId,
            member_id: 'member-uuid',
            item_name: 'Pelota de fútbol',
            status: 'Cancelado',
            loan_date: '2026-05-25T10:00:00.000Z',
            due_date: systemTime.toISOString()
        };

        // Simulamos la respuesta del repositorio al actualizar el estado
        vi.mocked(mockEquipmentLoanRepo.updateStatus).mockResolvedValueOnce(mockUpdatedLoan);

        const result = await useCase.execute(mockId);

        // Verificamos que se haya validado si se puede cancelar el préstamo
        expect(mockEquipmentLoanValidator.validateCanCancel).toHaveBeenCalledWith(mockId);

        // Verificamos que se haya llamado a updateStatus con los parámetros correctos
        expect(mockEquipmentLoanRepo.updateStatus).toHaveBeenCalledWith(
            mockId,
            'Cancelado',
            systemTime.toISOString()
        );

        expect(result).toEqual(mockUpdatedLoan);
    });

    it('debe lanzar un error si la validación para cancelar falla', async () => {
        const mockId = 'loan-uuid';
        const validationError = new Error('No se puede cancelar un préstamo que ya fue devuelto o está dañado');

        // Simulamos que el validador lanza un error
        vi.mocked(mockEquipmentLoanValidator.validateCanCancel).mockRejectedValueOnce(validationError);

        // Ejecutamos y comprobamos que lance el error de validación
        await expect(useCase.execute(mockId)).rejects.toThrow(
            'No se puede cancelar un préstamo que ya fue devuelto o está dañado'
        );

        // Verificamos que NO se haya actualizado el estado del préstamo
        expect(mockEquipmentLoanRepo.updateStatus).not.toHaveBeenCalled();
    });
});
