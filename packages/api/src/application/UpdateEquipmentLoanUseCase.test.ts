import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { UpdateEquipmentLoanUseCase } from './UpdateEquipmentLoanUseCase.js';
import { EquipmentLoanRepository } from '../domain/EquipmentLoanRepository.js';
import { EquipmentLoanValidator } from '../domain/services/EquipmentLoanValidator.js';
import { EquipmentLoanDTO, UpdateEquipmentLoanRequest } from '@alentapp/shared';

describe('UpdateEquipmentLoanUseCase', () => {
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
    const useCase = new UpdateEquipmentLoanUseCase(mockEquipmentLoanRepo, mockEquipmentLoanValidator);

    beforeEach(() => {
        vi.clearAllMocks();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('debe actualizar el estado del préstamo y registrar la fecha de vencimiento/devolución si el nuevo estado es Devuelto', async () => {
        const mockId = 'loan-uuid';
        const systemTime = new Date('2026-05-25T12:00:00.000Z');
        vi.setSystemTime(systemTime);

        const mockRequest: UpdateEquipmentLoanRequest = {
            status: 'Devuelto'
        };

        // Simulamos que la validación para actualizar pasa sin problemas
        vi.mocked(mockEquipmentLoanValidator.validateCanUpdate).mockResolvedValue(undefined);

        const mockUpdatedLoan: EquipmentLoanDTO = {
            id: mockId,
            member_id: 'member-uuid',
            item_name: 'Pelota de fútbol',
            status: 'Devuelto',
            loan_date: '2026-05-25T10:00:00.000Z',
            due_date: systemTime.toISOString()
        };

        // Simulamos la respuesta del repositorio
        vi.mocked(mockEquipmentLoanRepo.updateStatus).mockResolvedValueOnce(mockUpdatedLoan);

        const result = await useCase.execute(mockId, mockRequest);

        // Verificamos que se haya validado
        expect(mockEquipmentLoanValidator.validateCanUpdate).toHaveBeenCalledWith(mockId);

        // Verificamos que se haya llamado a updateStatus con la fecha actual del sistema
        expect(mockEquipmentLoanRepo.updateStatus).toHaveBeenCalledWith(
            mockId,
            'Devuelto',
            systemTime.toISOString()
        );

        expect(result).toEqual(mockUpdatedLoan);
    });

    it('debe actualizar el estado sin registrar fecha de vencimiento/devolución si el nuevo estado no la requiere', async () => {
        const mockId = 'loan-uuid';
        const mockRequest: UpdateEquipmentLoanRequest = {
            status: 'Prestado'
        };

        vi.mocked(mockEquipmentLoanValidator.validateCanUpdate).mockResolvedValue(undefined);

        const mockUpdatedLoan: EquipmentLoanDTO = {
            id: mockId,
            member_id: 'member-uuid',
            item_name: 'Pelota de fútbol',
            status: 'Prestado',
            loan_date: '2026-05-25T10:00:00.000Z',
            due_date: null
        };

        vi.mocked(mockEquipmentLoanRepo.updateStatus).mockResolvedValueOnce(mockUpdatedLoan);

        const result = await useCase.execute(mockId, mockRequest);

        expect(mockEquipmentLoanValidator.validateCanUpdate).toHaveBeenCalledWith(mockId);

        // Verificamos que se haya llamado a updateStatus con dueDate como undefined
        expect(mockEquipmentLoanRepo.updateStatus).toHaveBeenCalledWith(
            mockId,
            'Prestado',
            undefined
        );

        expect(result).toEqual(mockUpdatedLoan);
    });

    it('debe lanzar un error si la validación para actualizar falla', async () => {
        const mockId = 'loan-uuid';
        const mockRequest: UpdateEquipmentLoanRequest = {
            status: 'Devuelto'
        };
        const validationError = new Error('El préstamo ya está cerrado y no puede modificarse');

        vi.mocked(mockEquipmentLoanValidator.validateCanUpdate).mockRejectedValueOnce(validationError);

        await expect(useCase.execute(mockId, mockRequest)).rejects.toThrow(
            'El préstamo ya está cerrado y no puede modificarse'
        );

        expect(mockEquipmentLoanRepo.updateStatus).not.toHaveBeenCalled();
    });

    it('debe lanzar un error si el estado no está presente en el request', async () => {
        const mockId = 'loan-uuid';
        const mockRequest = {} as UpdateEquipmentLoanRequest; // Faltando status

        vi.mocked(mockEquipmentLoanValidator.validateCanUpdate).mockResolvedValue(undefined);

        await expect(useCase.execute(mockId, mockRequest)).rejects.toThrow(
            'El estado es requerido'
        );

        expect(mockEquipmentLoanRepo.updateStatus).not.toHaveBeenCalled();
    });
});
