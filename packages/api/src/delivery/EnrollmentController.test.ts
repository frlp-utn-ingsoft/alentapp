import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EnrollmentController } from './EnrollmentController.js';

describe('EnrollmentController', () => {
    const mockCreateUseCase = { execute: vi.fn() };
    const mockGetUseCase = { execute: vi.fn() };
    const mockUpdateUseCase = { execute: vi.fn() };
    const mockDeleteUseCase = { execute: vi.fn() };

    const controller = new EnrollmentController(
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
        body: { is_active: false }
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('update', () => {
        it('debe devolver status 200 y los datos actualizados', async () => {
            const mockEnrollment = { id: 'uuid-1', is_active: false };
            mockUpdateUseCase.execute.mockResolvedValueOnce(mockEnrollment);
            
            await controller.update(mockRequest as any, mockReply as any);
            
            expect(mockUpdateUseCase.execute).toHaveBeenCalledWith('uuid-1', { is_active: false });
            expect(mockReply.status).toHaveBeenCalledWith(200);
            expect(mockReply.send).toHaveBeenCalledWith({ data: mockEnrollment });
        });

        it('debe devolver status 404 si la inscripción no existe', async () => {
            mockUpdateUseCase.execute.mockRejectedValueOnce(new Error('No existe una inscripción con ese ID'));
            
            await controller.update(mockRequest as any, mockReply as any);
            
            expect(mockReply.status).toHaveBeenCalledWith(404);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'No existe una inscripción con ese ID' });
        });

        it('debe devolver status 500 para error interno', async () => {
            mockUpdateUseCase.execute.mockRejectedValueOnce(new Error('Database Error'));
            
            await controller.update(mockRequest as any, mockReply as any);
            
            expect(mockReply.status).toHaveBeenCalledWith(500);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'Error interno, reintente más tarde' });
        });
    });

    describe('delete', () => {
        it('debe devolver status 204 si la inscripción se elimina correctamente', async () => {
            mockDeleteUseCase.execute.mockResolvedValueOnce(undefined);
            
            await controller.delete(mockRequest as any, mockReply as any);
            
            expect(mockDeleteUseCase.execute).toHaveBeenCalledWith('uuid-1');
            expect(mockReply.status).toHaveBeenCalledWith(204);
            expect(mockReply.send).toHaveBeenCalledWith();
        });

        it('debe devolver status 404 si la inscripción no existe', async () => {
            mockDeleteUseCase.execute.mockRejectedValueOnce(new Error('No existe una inscripción con ese ID'));
            
            await controller.delete(mockRequest as any, mockReply as any);
            
            expect(mockReply.status).toHaveBeenCalledWith(404);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'No existe una inscripción con ese ID' });
        });

        it('debe devolver status 500 para error interno del servidor', async () => {
            mockDeleteUseCase.execute.mockRejectedValueOnce(new Error('Database Connection Error'));
            
            await controller.delete(mockRequest as any, mockReply as any);
            
            expect(mockReply.status).toHaveBeenCalledWith(500);
            expect(mockReply.send).toHaveBeenCalledWith({ error: 'Error interno, reintente más tarde' });
        });
    });
});
