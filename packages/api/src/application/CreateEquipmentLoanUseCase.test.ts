import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CreateEquipmentLoanUseCase } from './CreateEquipmentLoanUseCase.js';
import { EquipmentLoanRepository } from '../domain/EquipmentLoanRepository.js';
import { EquipmentLoanValidator } from '../domain/services/EquipmentLoanValidator.js';
import { CreateEquipmentLoanRequest, EquipmentLoanDTO } from '@alentapp/shared';

describe('CreateEquipmentLoanUseCase', () => {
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
    const useCase = new CreateEquipmentLoanUseCase(mockEquipmentLoanRepo, mockEquipmentLoanValidator);

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('debe registrar un préstamo de equipo de forma exitosa si pasa las validaciones', async () => {
        const mockRequest: CreateEquipmentLoanRequest = {
            member_id: 'member-uuid',
            item_name: 'Pelota de fútbol'
        };

        // Simulamos que el validador no arroja errores (pasa exitosamente)
        vi.mocked(mockEquipmentLoanValidator.validateMemberCanBorrow).mockResolvedValue(undefined);

        const mockSavedLoan: EquipmentLoanDTO = {
            id: 'loan-uuid',
            member_id: 'member-uuid',
            item_name: 'Pelota de fútbol',
            status: 'Prestado',
            loan_date: '2026-05-25T12:00:00.000Z',
            due_date: null
        };

        // Simulamos la respuesta de la base de datos (repositorio)
        vi.mocked(mockEquipmentLoanRepo.save).mockResolvedValueOnce(mockSavedLoan);

        const result = await useCase.execute(mockRequest);

        // Verificamos que se haya validado si el socio puede pedir prestado
        expect(mockEquipmentLoanValidator.validateMemberCanBorrow).toHaveBeenCalledWith('member-uuid');

        // Verificamos que se haya llamado al repositorio para guardar el préstamo con los datos correctos
        expect(mockEquipmentLoanRepo.save).toHaveBeenCalledWith({
            item_name: 'Pelota de fútbol',
            member_id: 'member-uuid'
        });

        // Verificamos que el resultado devuelto sea el esperado
        expect(result).toEqual(mockSavedLoan);
    });

    it('debe lanzar un error si la validación del socio falla', async () => {
        const mockRequest: CreateEquipmentLoanRequest = {
            member_id: 'cadete-member-uuid',
            item_name: 'Raqueta de tenis'
        };

        // Simulamos que el validador lanza un error (ej. socio Cadete no puede pedir material)
        const validationError = new Error('Los socios Cadete tienen prohibido solicitar material');
        vi.mocked(mockEquipmentLoanValidator.validateMemberCanBorrow).mockRejectedValueOnce(validationError);

        // Ejecutamos el caso de uso y esperamos que lance el error de validación
        await expect(useCase.execute(mockRequest)).rejects.toThrow('Los socios Cadete tienen prohibido solicitar material');

        // Verificamos que NO se haya guardado el préstamo en el repositorio
        expect(mockEquipmentLoanRepo.save).not.toHaveBeenCalled();
    });

    it('debe lanzar un error si el nombre del ítem no está presente', async () => {
        const mockRequest: CreateEquipmentLoanRequest = {
            member_id: 'member-uuid',
            item_name: '' // Nombre de ítem vacío o inválido
        };

        // Simulamos que la validación de socio pasa
        vi.mocked(mockEquipmentLoanValidator.validateMemberCanBorrow).mockResolvedValue(undefined);

        // Ejecutamos y esperamos que lance el error por falta de item_name
        await expect(useCase.execute(mockRequest)).rejects.toThrow('El nombre del ítem es requerido');

        // Verificamos que NO se haya guardado el préstamo en el repositorio
        expect(mockEquipmentLoanRepo.save).not.toHaveBeenCalled();
    });
});