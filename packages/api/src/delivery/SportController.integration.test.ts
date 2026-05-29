import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { UpdateSportRequest } from '@alentapp/shared';

vi.mock('../infrastructure/PostgresSportRepository.js', () => {
    return {
        PostgresSportRepository: class {
            async findAll() { return [{ id: '1', name: 'Fútbol Existente' }]; }
            async findActiveById(id: string) { return id === '1' ? { id: '1', name: 'Fútbol Existente', max_capacity: 22 } : null; }
            async findActiveByName(name: string) { return null; }
            async create(data: any) { return { id: '3', ...data }; }
            async update(id: string, data: any) { return { id, name: 'Fútbol Existente', ...data }; }
            async softDelete(id: string) { return; }
        }
    };
});

describe('Sport API Integration Tests - Update', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('PUT /api/v1/sports/:id', () => {
        it('debe retornar 200 y actualizar el deporte', async () => {
            const payload: UpdateSportRequest = {
                max_capacity: 30,
                additional_price: 2000
            };

            const response = await app.inject({
                method: 'PUT',
                url: '/api/v1/sports/1',
                payload
            });

            expect(response.statusCode).toBe(200);
            const body = JSON.parse(response.payload);
            expect(body.data.max_capacity).toBe(30);
            expect(body.data.additional_price).toBe(2000);
        });

        it('debe retornar 404 si el deporte no existe', async () => {
            const payload: UpdateSportRequest = {
                max_capacity: 10
            };

            const response = await app.inject({
                method: 'PUT',
                url: '/api/v1/sports/999', // No existe
                payload
            });

            expect(response.statusCode).toBe(404);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('No existe un deporte con ese ID');
        });

        it('debe retornar 400 si intentan modificar el nombre', async () => {
            const payload = {
                name: 'Intento de Cambio'
            };

            const response = await app.inject({
                method: 'PUT',
                url: '/api/v1/sports/1',
                payload
            });

            expect(response.statusCode).toBe(400);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('El nombre del deporte no puede modificarse');
        });
    });
});
