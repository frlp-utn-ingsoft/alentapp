import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';

vi.mock('../infrastructure/PostgresEnrollmentRepository.js', () => {
    return {
        PostgresEnrollmentRepository: class {
            async findAll() { return []; }
            async findById(id: string) { return id === '1' ? { id: '1', is_active: true } : null; }
            async findByMemberAndSport() { return null; }
            async create(data: any) { return { id: 'new', ...data }; }
            async update(id: string, data: any) { return { id, ...data }; }
            async softDelete(id: string) { return; }
        }
    };
});

describe('Enrollment API Integration Tests - Delete', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('DELETE /api/v1/enrollments/:id', () => {
        it('debe retornar 204 y eliminar la inscripción correctamente', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/api/v1/enrollments/1' // ID existente en el mock
            });

            expect(response.statusCode).toBe(204);
            expect(response.payload).toBe('');
        });

        it('debe retornar 404 si la inscripción a eliminar no existe', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/api/v1/enrollments/999' // No existe
            });

            expect(response.statusCode).toBe(404);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('No existe una inscripción con ese ID');
        });
    });
});
