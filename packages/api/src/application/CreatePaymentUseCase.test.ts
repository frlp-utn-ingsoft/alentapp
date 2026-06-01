import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CreatePaymentUseCase } from './CreatePaymentUseCase.js';
import { PaymentRepository } from '../domain/PaymentRepository.js';
import { PaymentValidator } from '../domain/services/PaymentValidator.js';
import { CreatePaymentRequest } from '@alentapp/shared';

describe('CreatePaymentUseCase', () => {
    // 1. MOCKS DE DEPENDENCIAS:
    // Se crean objetos simulados (mocks) para evitar que las pruebas se conecten 
    // a la base de datos real o ejecuten lógica de otras clases.
    const mockPaymentRepo = {
        save: vi.fn(),
        findById: vi.fn(),
    } as unknown as PaymentRepository;

    const mockPaymentValidator = {
        validateAmount: vi.fn(),
        validateMonth: vi.fn(),
        validateYear: vi.fn(),
        validateMemberExists: vi.fn(),
    } as unknown as PaymentValidator;

    // 2. INSTANCIACIÓN DEL CASO DE USO:
    // Se inyectan los mocks creados anteriormente en el constructor de la clase.
    const useCase = new CreatePaymentUseCase(mockPaymentRepo, mockPaymentValidator);

    // 3. LIMPIEZA DE MOCKS:
    // Antes de cada test, se limpian los registros de llamadas previas en los mocks
    // para asegurar la independencia de cada prueba.
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('debe crear un pago exitosamente con datos válidos', async () => {
        // --- ARRANGE (Preparación) ---
        // Se define la solicitud simulada con datos considerados válidos.
        const mockRequest: CreatePaymentRequest = {
            amount: 5000,
            month: 5,
            year: 2026,
            due_date: '2026-05-31',
            member_id: 'socio-abc',
        };

        // Se simula la respuesta del repositorio cuando se llame al método .save()
        vi.mocked(mockPaymentRepo.save).mockResolvedValueOnce({
            id: 'pago-uuid',
            amount: 5000,
            month: 5,
            year: 2026,
            due_date: new Date('2026-05-31'),
            status: 'Pending',
            member_id: 'socio-abc',
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null,
        } as any);

        // --- ACT (Acción) ---
        // Se ejecuta el caso de uso bajo prueba.
        const result = await useCase.execute(mockRequest);

        // --- ASSERT (Verificación) ---
        // 1. Se verifica que se hayan llamado todos los métodos de validación con los valores de la solicitud.
        expect(mockPaymentValidator.validateAmount).toHaveBeenCalledWith(5000);
        expect(mockPaymentValidator.validateMonth).toHaveBeenCalledWith(5);
        expect(mockPaymentValidator.validateYear).toHaveBeenCalledWith(2026);
        expect(mockPaymentValidator.validateMemberExists).toHaveBeenCalledWith('socio-abc');

        // 2. Se verifica que el caso de uso haya llamado al repositorio para persistir la información correcta.
        expect(mockPaymentRepo.save).toHaveBeenCalledWith({
            amount: 5000,
            month: 5,
            year: 2026,
            due_date: '2026-05-31',
            member_id: 'socio-abc',
        });

        // 3. Se verifica que la respuesta devuelta contenga el ID simulado y el estado inicial esperado.
        expect(result.id).toBe('pago-uuid');
        expect(result.status).toBe('Pending');
    });

    it('debe propagar los errores lanzados por el validador', async () => {
        // --- ARRANGE (Preparación) ---
        // Se crea una solicitud con un monto inválido de forma intencional.
        const mockRequest: CreatePaymentRequest = {
            amount: -100,
            month: 5,
            year: 2026,
            due_date: '2026-05-31',
            member_id: 'socio-abc',
        };

        // Se configura el mock del validador para que lance un error específico al validar el monto.
        vi.mocked(mockPaymentValidator.validateAmount).mockImplementationOnce(() => {
            throw new Error('El monto debe ser mayor a cero');
        });

        // --- ACT & ASSERT (Acción y Verificación) ---
        // Se ejecuta y se verifica simultáneamente que el caso de uso propague
        // el mismo error que el validador arrojó.
        await expect(useCase.execute(mockRequest)).rejects.toThrow('El monto debe ser mayor a cero');

        // Se verifica que al haber fallado la validación, nunca se llame al repositorio.
        expect(mockPaymentRepo.save).not.toHaveBeenCalled();
    });
});
