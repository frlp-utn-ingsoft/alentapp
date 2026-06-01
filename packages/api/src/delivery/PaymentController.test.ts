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

describe('PaymentController', () => {
    describe('create', () => {
        const mockRequest = {
            body: {
                amount: 5000,
                month: 6,
                year: 2026,
                due_date: '2026-06-30',
                member_id: 'socio-123'
            }
        };

        it('debe devolver status 201 y los datos si el pago se crea con éxito', async () => {
            // --- ARRANGE ---
            const createdPayment = { id: 'pago-uuid', ...mockRequest.body, status: 'Pending' };
            mockCreateUseCase.execute.mockResolvedValueOnce(createdPayment);

            // --- ACT ---
            await controller.create(mockRequest as any, mockReply as any);

            // --- ASSERT ---
            expect(mockCreateUseCase.execute).toHaveBeenCalledWith(mockRequest.body);
            expect(mockReply.status).toHaveBeenCalledWith(201);
            expect(mockReply.send).toHaveBeenCalledWith({ data: createdPayment });
        });

        it('debe devolver status 404 si el socio no existe', async () => {
            // --- ARRANGE ---
            mockCreateUseCase.execute.mockRejectedValueOnce(new Error('No existe un socio con ese ID'));

            // --- ACT ---
            await controller.create(mockRequest as any, mockReply as any);

            // --- ASSERT ---
            expect(mockReply.status).toHaveBeenCalledWith(404);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'No existe un socio con ese ID' });
        });

        it('debe devolver status 400 si el monto es menor o igual a cero', async () => {
            // --- ARRANGE ---
            mockCreateUseCase.execute.mockRejectedValueOnce(new Error('El monto debe ser mayor a cero'));

            // --- ACT ---
            await controller.create(mockRequest as any, mockReply as any);

            // --- ASSERT ---
            expect(mockReply.status).toHaveBeenCalledWith(400);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'El monto debe ser mayor a cero' });
        });

        it('debe devolver status 500 para cualquier otro error imprevisto', async () => {
            // --- ARRANGE ---
            mockCreateUseCase.execute.mockRejectedValueOnce(new Error('Generico / Prisma error'));

            // --- ACT ---
            await controller.create(mockRequest as any, mockReply as any);

            // --- ASSERT ---
            expect(mockReply.status).toHaveBeenCalledWith(500);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'Error interno, reintente más tarde' });
        });
    });
});
