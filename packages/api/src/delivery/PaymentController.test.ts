import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PaymentController } from './PaymentController.js';

describe('PaymentController - PATCH (confirm)', () => {
    // 1. MOCKS DE CASOS DE USO:
    // Se crean stubs para cada uno de los casos de uso inyectados en el controlador.
    const mockCreateUseCase = { execute: vi.fn() };
    const mockGetUseCase = { execute: vi.fn() };
    const mockUpdateUseCase = { execute: vi.fn() };
    const mockCancelUseCase = { execute: vi.fn() };

    // Se inyectan los mocks en la instancia del controlador.
    const controller = new PaymentController(
        mockCreateUseCase as any,
        mockGetUseCase as any,
        mockUpdateUseCase as any,
        mockCancelUseCase as any
    );

    // Se simula el objeto reply (FastifyReply) con métodos encadenables.
    const mockReply = {
        status: vi.fn().mockReturnThis(),
        send: vi.fn()
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('confirm', () => {
        const mockRequest = {
            params: { id: 'pago-1' },
            body: {
                status: 'Paid',
                payment_date: '2026-05-31T12:00:00Z'
            }
        };

        it('debe devolver status 200 y el pago confirmado si es exitoso', async () => {
            // --- ARRANGE ---
            const confirmedPayment = { id: 'pago-1', ...mockRequest.body, amount: 5000 };
            mockUpdateUseCase.execute.mockResolvedValueOnce(confirmedPayment);

            // --- ACT ---
            await controller.confirm(mockRequest as any, mockReply as any);

            // --- ASSERT ---
            expect(mockUpdateUseCase.execute).toHaveBeenCalledWith('pago-1', mockRequest.body);
            expect(mockReply.status).toHaveBeenCalledWith(200);
            expect(mockReply.send).toHaveBeenCalledWith({ data: confirmedPayment });
        });

        it('debe devolver status 404 si el pago no existe', async () => {
            // --- ARRANGE ---
            mockUpdateUseCase.execute.mockRejectedValueOnce(new Error('No existe un pago con ese ID'));

            // --- ACT ---
            await controller.confirm(mockRequest as any, mockReply as any);

            // --- ASSERT ---
            expect(mockReply.status).toHaveBeenCalledWith(404);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'No existe un pago con ese ID' });
        });

        it('debe devolver status 409 si el pago ya fue confirmado o cancelado', async () => {
            // --- ARRANGE ---
            mockUpdateUseCase.execute.mockRejectedValueOnce(new Error('El pago ya fue confirmado y no puede modificarse'));

            // --- ACT ---
            await controller.confirm(mockRequest as any, mockReply as any);

            // --- ASSERT ---
            expect(mockReply.status).toHaveBeenCalledWith(409);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'El pago ya fue confirmado y no puede modificarse' });
        });

        it('debe devolver status 400 ante cualquier otro error de validación', async () => {
            // --- ARRANGE ---
            mockUpdateUseCase.execute.mockRejectedValueOnce(new Error('Formato de fecha inválido'));

            // --- ACT ---
            await controller.confirm(mockRequest as any, mockReply as any);

            // --- ASSERT ---
            expect(mockReply.status).toHaveBeenCalledWith(400);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'Formato de fecha inválido' });
        });
    });
});
