import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SportController } from './SportController.js';

describe('SportController - Delete', () => {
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
        params: { id: 'uuid-1' }
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('delete', () => {
        it('debe devolver status 204 si el deporte se elimina correctamente', async () => {
            mockDeleteUseCase.execute.mockResolvedValueOnce(undefined);
            
            await controller.delete(mockRequest as any, mockReply as any);
            
            expect(mockDeleteUseCase.execute).toHaveBeenCalledWith('uuid-1');
            expect(mockReply.status).toHaveBeenCalledWith(204);
            expect(mockReply.send).toHaveBeenCalledWith();
        });

        it('debe devolver status 404 si el deporte no existe', async () => {
            mockDeleteUseCase.execute.mockRejectedValueOnce(new Error('No existe un deporte con ese ID'));
            
            await controller.delete(mockRequest as any, mockReply as any);
            
            expect(mockReply.status).toHaveBeenCalledWith(404);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'No existe un deporte con ese ID' });
        });

        it('debe devolver status 500 para error interno del servidor', async () => {
            mockDeleteUseCase.execute.mockRejectedValueOnce(new Error('Database Connection Error'));
            
            await controller.delete(mockRequest as any, mockReply as any);
            
            expect(mockReply.status).toHaveBeenCalledWith(500);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'Error interno, reintente más tarde' });
        });
    });
});
