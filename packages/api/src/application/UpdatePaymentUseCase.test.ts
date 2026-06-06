import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UpdatePaymentUseCase } from './UpdatePaymentUseCase.js';
import { PaymentRepository } from '../domain/PaymentRepository.js';
import { PaymentValidator } from '../domain/services/PaymentValidator.js';
import { UpdatePaymentRequest } from '@alentapp/shared';

describe('UpdatePaymentUseCase', () => {
    // 1. MOCKS DE DEPENDENCIAS:
    // Se crean stubs para el repositorio de pagos y su validador asociado.
    const mockPaymentRepo = {
        updateStatus: vi.fn(),
        findById: vi.fn(),
    } as unknown as PaymentRepository;

    const mockPaymentValidator = {
        validateCanUpdate: vi.fn(),
    } as unknown as PaymentValidator;

    // Se inyectan los mocks en el constructor de la clase del caso de uso.
    const useCase = new UpdatePaymentUseCase(mockPaymentRepo, mockPaymentValidator);

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('debe confirmar y actualizar el estado del pago exitosamente a Paid', async () => {
        // --- ARRANGE ---
        const paymentId = 'pago-1';
        const mockRequest: UpdatePaymentRequest = {
            status: 'Paid',
            payment_date: '2026-05-31T12:00:00Z',
        };

        const updatedPayment = {
            id: paymentId,
            amount: 5000,
            month: 5,
            year: 2026,
            due_date: '2026-05-31',
            status: 'Paid',
            payment_date: '2026-05-31T12:00:00Z',
            member_id: 'socio-abc',
        };

        // Se simulan los comportamientos exitosos del validador y del repositorio.
        vi.mocked(mockPaymentValidator.validateCanUpdate).mockResolvedValueOnce(undefined);
        vi.mocked(mockPaymentRepo.updateStatus).mockResolvedValueOnce(updatedPayment as any);

        // --- ACT ---
        const result = await useCase.execute(paymentId, mockRequest);

        // --- ASSERT ---
        // Se verifica que se haya invocado la validación para comprobar si es editable.
        expect(mockPaymentValidator.validateCanUpdate).toHaveBeenCalledWith(paymentId);
        // Se verifica que se llame al repositorio con el estado 'Paid' y la fecha del pago.
        expect(mockPaymentRepo.updateStatus).toHaveBeenCalledWith(paymentId, 'Paid', '2026-05-31T12:00:00Z');
        // Se comprueba el estado resultante.
        expect(result.status).toBe('Paid');
        expect(result.payment_date).toBe('2026-05-31T12:00:00Z');
    });

    it('debe propagar los errores si la validación validateCanUpdate falla', async () => {
        // --- ARRANGE ---
        const paymentId = 'pago-ya-cerrado';
        const mockRequest: UpdatePaymentRequest = {
            status: 'Paid',
            payment_date: '2026-05-31T12:00:00Z',
        };

        // Se configura el validador simulado para que arroje una excepción.
        vi.mocked(mockPaymentValidator.validateCanUpdate).mockRejectedValueOnce(
            new Error('El pago ya fue confirmado y no puede modificarse')
        );

        // --- ACT & ASSERT ---
        // Se verifica que se propage el error y que no se invoque al repositorio.
        await expect(useCase.execute(paymentId, mockRequest)).rejects.toThrow(
            'El pago ya fue confirmado y no puede modificarse'
        );
        expect(mockPaymentRepo.updateStatus).not.toHaveBeenCalled();
    });
});
