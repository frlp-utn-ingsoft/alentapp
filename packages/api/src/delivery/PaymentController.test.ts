import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PaymentController } from './PaymentController.js';

describe('PaymentController - GET (getAll)', () => {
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

    describe('getAll', () => {
        it('debe devolver status 200 y el listado de pagos', async () => {
            // --- ARRANGE ---
            const mockPayments = [{ id: 'pago-1', amount: 3000, status: 'Pending' }];
            mockGetUseCase.execute.mockResolvedValueOnce(mockPayments);

            // --- ACT ---
            await controller.getAll({} as any, mockReply as any);

            // --- ASSERT ---
            expect(mockGetUseCase.execute).toHaveBeenCalled();
            expect(mockReply.status).toHaveBeenCalledWith(200);
            expect(mockReply.send).toHaveBeenCalledWith({ data: mockPayments });
        });

        it('debe devolver status 500 si falla el caso de uso', async () => {
            // --- ARRANGE ---
            mockGetUseCase.execute.mockRejectedValueOnce(new Error('Database error'));

            // --- ACT ---
            await controller.getAll({} as any, mockReply as any);

            // --- ASSERT ---
            expect(mockReply.status).toHaveBeenCalledWith(500);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'Database error' });
        });
    });
});
