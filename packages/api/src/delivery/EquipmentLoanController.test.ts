import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EquipmentLoanController } from './EquipmentLoanController.js';

describe('EquipmentLoanController', () => {
    // 1. Mocks de los Casos de Uso
    const mockCreateUseCase = { execute: vi.fn() };
    const mockGetUseCase = { execute: vi.fn() };
    const mockUpdateUseCase = { execute: vi.fn() };
    const mockCancelUseCase = { execute: vi.fn() };

    const controller = new EquipmentLoanController(
        mockCreateUseCase as any,
        mockGetUseCase as any,
        mockUpdateUseCase as any,
        mockCancelUseCase as any
    );

    // 2. Mocks de Fastify Request y Reply
    const mockReply = {
        status: vi.fn().mockReturnThis(),
        send: vi.fn()
    };

    const mockRequest = {
        body: { member_id: 'member-123', item_name: 'Pelota' },
        params: { id: 'loan-123' }
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getAll', () => {
        it('debe retornar status 200 y el listado de préstamos si la consulta es exitosa', async () => {
            const mockLoans = [
                { id: '1', item_name: 'Pelota', member_id: 'member-123', status: 'Prestado' }
            ];
            mockGetUseCase.execute.mockResolvedValueOnce(mockLoans);

            await controller.getAll(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(200);
            expect(mockReply.send).toHaveBeenCalledWith({ data: mockLoans });
        });

        it('debe retornar status 500 si falla el caso de uso', async () => {
            mockGetUseCase.execute.mockRejectedValueOnce(new Error('Database error'));

            await controller.getAll(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(500);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'Database error' });
        });
    });

    describe('create', () => {
        it('debe retornar status 201 y el préstamo creado si es exitoso', async () => {
            const mockLoan = { id: 'new-id', item_name: 'Pelota', member_id: 'member-123', status: 'Prestado' };
            mockCreateUseCase.execute.mockResolvedValueOnce(mockLoan);

            await controller.create(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(201);
            expect(mockReply.send).toHaveBeenCalledWith({ data: mockLoan });
        });

        it('debe retornar status 404 si el socio no existe', async () => {
            mockCreateUseCase.execute.mockRejectedValueOnce(new Error('No existe un socio con ese ID'));

            await controller.create(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(404);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'No existe un socio con ese ID' });
        });

        it('debe retornar status 403 si el socio tiene prohibido solicitar material', async () => {
            mockCreateUseCase.execute.mockRejectedValueOnce(new Error('Los socios Cadete tienen prohibido solicitar material'));

            await controller.create(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(403);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'Los socios Cadete tienen prohibido solicitar material' });
        });

        it('debe retornar status 400 si falta un campo requerido', async () => {
            mockCreateUseCase.execute.mockRejectedValueOnce(new Error('El nombre del ítem es requerido'));

            await controller.create(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(400);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'El nombre del ítem es requerido' });
        });

        it('debe retornar status 500 ante cualquier otro error interno', async () => {
            mockCreateUseCase.execute.mockRejectedValueOnce(new Error('Algún error imprevisto'));

            await controller.create(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(500);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'Error interno, reintente más tarde' });
        });
    });

    describe('updateStatus', () => {
        it('debe retornar status 200 y el préstamo modificado si es exitoso', async () => {
            const mockLoan = { id: 'loan-123', item_name: 'Pelota', member_id: 'member-123', status: 'Devuelto' };
            mockUpdateUseCase.execute.mockResolvedValueOnce(mockLoan);

            const mockUpdateReq = {
                params: { id: 'loan-123' },
                body: { status: 'Devuelto' }
            };

            await controller.updateStatus(mockUpdateReq as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(200);
            expect(mockReply.send).toHaveBeenCalledWith({ data: mockLoan });
        });

        it('debe retornar status 404 si el préstamo no existe', async () => {
            mockUpdateUseCase.execute.mockRejectedValueOnce(new Error('No existe un préstamo con ese ID'));

            await controller.updateStatus(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(404);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'No existe un préstamo con ese ID' });
        });

        it('debe retornar status 400 ante otros errores de validación', async () => {
            mockUpdateUseCase.execute.mockRejectedValueOnce(new Error('El préstamo ya está cerrado y no puede modificarse'));

            await controller.updateStatus(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(400);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'El préstamo ya está cerrado y no puede modificarse' });
        });
    });

    describe('cancel', () => {
        it('debe retornar status 200 y el préstamo cancelado si es exitoso', async () => {
            const mockLoan = { id: 'loan-123', item_name: 'Pelota', member_id: 'member-123', status: 'Cancelado' };
            mockCancelUseCase.execute.mockResolvedValueOnce(mockLoan);

            await controller.cancel(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(200);
            expect(mockReply.send).toHaveBeenCalledWith({ data: mockLoan });
        });

        it('debe retornar status 404 si el préstamo no existe', async () => {
            mockCancelUseCase.execute.mockRejectedValueOnce(new Error('No existe un préstamo con ese ID'));

            await controller.cancel(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(404);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'No existe un préstamo con ese ID' });
        });

        it('debe retornar status 400 si no se puede cancelar', async () => {
            mockCancelUseCase.execute.mockRejectedValueOnce(new Error('No se puede cancelar un préstamo que ya fue devuelto o está dañado'));

            await controller.cancel(mockRequest as any, mockReply as any);

            expect(mockReply.status).toHaveBeenCalledWith(400);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'No se puede cancelar un préstamo que ya fue devuelto o está dañado' });
        });
    });
});
