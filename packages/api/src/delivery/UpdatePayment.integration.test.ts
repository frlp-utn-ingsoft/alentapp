import { vi } from 'vitest';

vi.hoisted(() => {
    // Se establece un DATABASE_URL ficticio usando vi.hoisted para adelantarse 
    // a la evaluación de las importaciones de ES modules.
    process.env.DATABASE_URL = 'postgresql://mock:mock@localhost:5432/mock';
});

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';

// Se mockea el repositorio de pagos para simular los estados del pago
vi.mock('../infrastructure/PostgresPaymentRepository.js', () => {
    return {
        PostgresPaymentRepository: class {
            async save(_data: any) { return {} as any; }
            async findById(id: string) {
                if (id === 'pago-1') {
                    return {
                        id: 'pago-1',
                        amount: 5000,
                        month: 5,
                        year: 2026,
                        due_date: '2026-05-31',
                        status: 'Pending',
                        member_id: 'member-1'
                    };
                }
                if (id === 'pago-pagado') {
                    return {
                        id: 'pago-pagado',
                        amount: 5000,
                        month: 5,
                        year: 2026,
                        due_date: '2026-05-31',
                        status: 'Paid',
                        member_id: 'member-1'
                    };
                }
                return null;
            }
            async updateStatus(id: string, status: any, paymentDate?: string) {
                return {
                    id,
                    status,
                    amount: 5000,
                    month: 5,
                    year: 2026,
                    due_date: '2026-05-31',
                    payment_date: paymentDate || new Date().toISOString(),
                    member_id: 'member-1'
                };
            }
            async findAll() { return []; }
        }
    };
});

// Se mockea el repositorio de socios
vi.mock('../infrastructure/PostgresMemberRepository.js', () => {
    return {
        PostgresMemberRepository: class {
            async findById(id: string) { return null; }
            async findByDni(_dni: string) { return null; }
            async findAll() { return []; }
            async create(data: any) { return { id: 'member-1', ...data }; }
            async update(id: string, data: any) { return { id, ...data }; }
            async delete(_id: string) { return; }
        }
    };
});

describe('Payment API Integration Tests - PATCH /api/v1/payment/:id/confirm', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready(); // Se inicializa el servidor Fastify antes de las pruebas
    });

    afterAll(async () => {
        await app.close(); // Se cierra el servidor Fastify al finalizar
    });

    it('debe retornar 200 y confirmar el pago si está en estado Pending', async () => {
        // --- ACT ---
        const response = await app.inject({
            method: 'PATCH',
            url: '/api/v1/payment/pago-1/confirm',
            payload: {
                status: 'Paid',
                payment_date: '2026-05-31T12:00:00Z'
            }
        });

        // --- ASSERT ---
        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.payload);
        expect(body.data.id).toBe('pago-1');
        expect(body.data.status).toBe('Paid');
        expect(body.data.payment_date).toBe('2026-05-31T12:00:00Z');
    });

    it('debe retornar 404 si el pago no existe', async () => {
        // --- ACT ---
        const response = await app.inject({
            method: 'PATCH',
            url: '/api/v1/payment/pago-inexistente/confirm',
            payload: {
                status: 'Paid',
                payment_date: '2026-05-31T12:00:00Z'
            }
        });

        // --- ASSERT ---
        expect(response.statusCode).toBe(404);
        const body = JSON.parse(response.payload);
        expect(body.error).toBe('No existe un pago con ese ID');
    });

    it('debe retornar 409 si el pago ya está pagado', async () => {
        // --- ACT ---
        const response = await app.inject({
            method: 'PATCH',
            url: '/api/v1/payment/pago-pagado/confirm',
            payload: {
                status: 'Paid',
                payment_date: '2026-05-31T12:00:00Z'
            }
        });

        // --- ASSERT ---
        expect(response.statusCode).toBe(409);
        const body = JSON.parse(response.payload);
        expect(body.error).toBe('El pago ya fue confirmado y no puede modificarse');
    });
});
