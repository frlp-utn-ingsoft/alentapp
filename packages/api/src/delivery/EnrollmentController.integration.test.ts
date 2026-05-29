import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { UpdateEnrollmentRequest } from '@alentapp/shared';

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

describe('Enrollment API Integration Tests - Update', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('PUT /api/v1/enrollments/:id', () => {
        it('debe retornar 200 y actualizar el estado de la inscripción', async () => {
            const payload: UpdateEnrollmentRequest = {
                is_active: false
            };

            const response = await app.inject({
                method: 'PUT',
                url: '/api/v1/enrollments/1', // ID existente
                payload
            });

            expect(response.statusCode).toBe(200);
            const body = JSON.parse(response.payload);
            expect(body.data.is_active).toBe(false);
        });

        it('debe retornar 404 si la inscripción no existe', async () => {
            const payload: UpdateEnrollmentRequest = {
                is_active: false
            };

            const response = await app.inject({
                method: 'PUT',
                url: '/api/v1/enrollments/999', // No existe
                payload
            });

            expect(response.statusCode).toBe(404);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('No existe una inscripción con ese ID');
        });
    });
});
