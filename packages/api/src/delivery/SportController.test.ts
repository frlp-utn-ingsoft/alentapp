import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SportController } from './SportController.js';

describe('SportController - Update', () => {
    const mockCreateUseCase = { execute: vi.fn() };
    const mockGetUseCase = { execute: vi.fn() };
    const mockUpdateUseCase = { execute: vi.fn() };
    const mockDeleteUseCase = { execute: vi.fn() };

    const controller = new SportController(
        mockCreateUseCase as any,
        mockGetUseCase as any,
        mockUpdateUseCase as any,
        mockDeleteUseCase as any
    );

    const mockReply = {
        status: vi.fn().mockReturnThis(),
        send: vi.fn()
    };

    const mockRequest = {
        params: { id: 'uuid-1' },
        body: { max_capacity: 10 }
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('update', () => {
        it('debe devolver status 200 y los datos si se actualiza exitosamente', async () => {
            const mockSport = { id: 'uuid-1', name: 'Tenis', max_capacity: 10 };
            mockUpdateUseCase.execute.mockResolvedValueOnce(mockSport);
            
            await controller.update(mockRequest as any, mockReply as any);
            
            expect(mockUpdateUseCase.execute).toHaveBeenCalledWith('uuid-1', { max_capacity: 10 });
            expect(mockReply.status).toHaveBeenCalledWith(200);
            expect(mockReply.send).toHaveBeenCalledWith({ data: mockSport });
        });

        it('debe devolver status 404 si el deporte no existe', async () => {
            mockUpdateUseCase.execute.mockRejectedValueOnce(new Error('No existe un deporte con ese ID'));
            
            await controller.update(mockRequest as any, mockReply as any);
            
            expect(mockReply.status).toHaveBeenCalledWith(404);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'No existe un deporte con ese ID' });
        });

        it('debe devolver status 400 si intentan modificar el nombre', async () => {
            mockUpdateUseCase.execute.mockRejectedValueOnce(new Error('El nombre del deporte no puede modificarse'));
            
            await controller.update({ params: { id: 'uuid-1' }, body: { name: 'Otro' } } as any, mockReply as any);
            
            expect(mockReply.status).toHaveBeenCalledWith(400);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'El nombre del deporte no puede modificarse' });
        });

        it('debe devolver status 500 para error interno del servidor', async () => {
            mockUpdateUseCase.execute.mockRejectedValueOnce(new Error('Prisma error'));
            
            await controller.update(mockRequest as any, mockReply as any);
            
            expect(mockReply.status).toHaveBeenCalledWith(500);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'Error interno, reintente más tarde' });
        });
    });
});
