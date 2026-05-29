import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';

vi.mock('../infrastructure/PostgresSportRepository.js', () => {
    return {
        PostgresSportRepository: class {
            async findAll() { return [{ id: '1', name: 'Fútbol Existente' }]; }
            async findActiveById(id: string) { return id === '1' ? { id: '1', name: 'Fútbol Existente', max_capacity: 22 } : null; }
            async findActiveByName(name: string) { return null; }
            async create(data: any) { return { id: '3', ...data }; }
            async update(id: string, data: any) { return { id, ...data }; }
            async softDelete(id: string) { return; }
        }
    };
});

describe('Sport API Integration Tests - Delete', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('DELETE /api/v1/sports/:id', () => {
        it('debe retornar 204 y eliminar el deporte correctamente', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/api/v1/sports/1' // ID existente en el mock
            });

            expect(response.statusCode).toBe(204);
            expect(response.payload).toBe('');
        });

        it('debe retornar 404 si el deporte a eliminar no existe', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/api/v1/sports/999' // No existe
            });

            expect(response.statusCode).toBe(404);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('No existe un deporte con ese ID');
        });
    });
});
