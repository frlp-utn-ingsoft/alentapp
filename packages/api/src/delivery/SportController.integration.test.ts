import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { CreateSportRequest, UpdateSportRequest } from '@alentapp/shared';

vi.mock('../infrastructure/PostgresSportRepository.js', () => {
    return {
        PostgresSportRepository: class {
            async findAll() { return [{ id: '1', name: 'Fútbol Existente' }]; }
            async findActiveById(id: string) { return id === '1' ? { id: '1', name: 'Fútbol Existente', max_capacity: 22 } : null; }
            async findActiveByName(name: string) { return name === 'Tenis' ? { id: '2', name: 'Tenis' } : null; }
            async create(data: any) { return { id: '3', ...data }; }
            async update(id: string, data: any) { return { id, name: 'Fútbol Existente', ...data }; }
            async softDelete(id: string) { return; }
        }
    };
});

describe('Sport API Integration Tests', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('POST /api/v1/sports', () => {
        it('debe retornar 201 y crear el deporte', async () => {
            const payload: CreateSportRequest = {
                name: 'Basket',
                description: 'Cancha techada',
                max_capacity: 10,
                additional_price: 500,
                requires_medical_certificate: true
            };

            const response = await app.inject({
                method: 'POST',
                url: '/api/v1/sports',
                payload
            });

            expect(response.statusCode).toBe(201);
            const body = JSON.parse(response.payload);
            expect(body.data.name).toBe('Basket');
            expect(body.data.id).toBeDefined();
        });

        it('debe retornar 409 si el nombre del deporte ya existe', async () => {
            const payload: CreateSportRequest = {
                name: 'Tenis', // Nombre mockeado como existente
                max_capacity: 4
            };

            const response = await app.inject({
                method: 'POST',
                url: '/api/v1/sports',
                payload
            });

            expect(response.statusCode).toBe(409);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('Ya existe un deporte con ese nombre');
        });

        it('debe retornar 400 si la capacidad es menor o igual a cero', async () => {
            const payload: CreateSportRequest = {
                name: 'Voley',
                max_capacity: 0
            };

            const response = await app.inject({
                method: 'POST',
                url: '/api/v1/sports',
                payload
            });

            expect(response.statusCode).toBe(400);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('El cupo máximo debe ser mayor a cero');
        });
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
