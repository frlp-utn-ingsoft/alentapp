import { vi } from 'vitest';

vi.hoisted(() => {
    // Se establece un DATABASE_URL ficticio usando vi.hoisted para adelantarse 
    // a la evaluación de las importaciones de ES modules.
    process.env.DATABASE_URL = 'postgresql://mock:mock@localhost:5432/mock';
});

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { CreatePaymentRequest } from '@alentapp/shared';

// Se mockea el repositorio de pagos para evitar la conexión real a la base de datos
vi.mock('../infrastructure/PostgresPaymentRepository.js', () => {
    return {
        PostgresPaymentRepository: class {
            async save(data: any) {
                return {
                    id: 'pago-1',
                    status: 'Pending',
                    amount: data.amount,
                    month: data.month,
                    year: data.year,
                    due_date: data.due_date,
                    member_id: data.member_id,
                    payment_date: null,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                    deleted_at: null
                };
            }
            async findById(_id: string) { return null; }
            async updateStatus(id: string, status: any) { return { id, status }; }
            async findAll() { return []; }
        }
    };
});

// Se mockea el repositorio de socios para validar la existencia del socio asociado al pago
vi.mock('../infrastructure/PostgresMemberRepository.js', () => {
    return {
        PostgresMemberRepository: class {
            async findById(id: string) {
                return id === 'member-1' ? { id: 'member-1', name: 'Socio Test' } : null;
            }
            async findByDni(_dni: string) { return null; }
            async findAll() { return []; }
            async create(data: any) { return { id: 'member-1', ...data }; }
            async update(id: string, data: any) { return { id, ...data }; }
            async delete(_id: string) { return; }
        }
    };
});

describe('Payment API Integration Tests - POST /api/v1/payment', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready(); // Se inicializa el servidor Fastify antes de las pruebas
    });

    afterAll(async () => {
        await app.close(); // Se cierra el servidor Fastify al finalizar
    });

    it('debe retornar 201 y crear el pago si los datos son válidos y el socio existe', async () => {
        // --- ARRANGE ---
        const payload: CreatePaymentRequest = {
            amount: 7500,
            month: 7,
            year: 2026,
            due_date: '2026-07-31',
            member_id: 'member-1',
        };

        // --- ACT ---
        const response = await app.inject({
            method: 'POST',
            url: '/api/v1/payment',
            payload,
        });

        // --- ASSERT ---
        expect(response.statusCode).toBe(201);
        const body = JSON.parse(response.payload);
        expect(body.data.id).toBe('pago-1');
        expect(body.data.amount).toBe(7500);
        expect(body.data.status).toBe('Pending');
    });

    it('debe retornar 404 si el socio no existe', async () => {
        // --- ARRANGE ---
        const payload: CreatePaymentRequest = {
            amount: 7500,
            month: 7,
            year: 2026,
            due_date: '2026-07-31',
            member_id: 'socio-inexistente',
        };

        // --- ACT ---
        const response = await app.inject({
            method: 'POST',
            url: '/api/v1/payment',
            payload,
        });

        // --- ASSERT ---
        expect(response.statusCode).toBe(404);
        const body = JSON.parse(response.payload);
        expect(body.error).toBe('No existe un socio con ese ID');
    });

    it('debe retornar 400 si el monto es menor o igual a cero', async () => {
        // --- ARRANGE ---
        const payload: CreatePaymentRequest = {
            amount: 0,
            month: 7,
            year: 2026,
            due_date: '2026-07-31',
            member_id: 'member-1',
        };

        // --- ACT ---
        const response = await app.inject({
            method: 'POST',
            url: '/api/v1/payment',
            payload,
        });

        // --- ASSERT ---
        expect(response.statusCode).toBe(400);
        const body = JSON.parse(response.payload);
        expect(body.error).toBe('El monto debe ser mayor a cero');
    });
});
