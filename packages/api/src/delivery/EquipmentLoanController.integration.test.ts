import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { CreateEquipmentLoanRequest, UpdateEquipmentLoanRequest } from '@alentapp/shared';

// Mockeamos los repositorios para que el flujo completo de Fastify funcione sin la DB real.
vi.mock('../infrastructure/PostgresMemberRepository.js', () => {
    return {
        PostgresMemberRepository: class {
            async findById(id: string) {
                if (id === 'pleno-id') {
                    return { id: 'pleno-id', name: 'Socio Pleno', category: 'Pleno', status: 'Activo' };
                }
                if (id === 'cadete-id') {
                    return { id: 'cadete-id', name: 'Socio Cadete', category: 'Cadete', status: 'Activo' };
                }
                if (id === 'adherente-id') {
                    return { id: 'adherente-id', name: 'Socio Adherente', category: 'Adherente', status: 'Activo' };
                }
                return null;
            }
        }
    };
});

vi.mock('../infrastructure/PostgresEquipmentLoanRepository.js', () => {
    return {
        PostgresEquipmentLoanRepository: class {
            async save(data: any) {
                return {
                    id: 'new-loan-id',
                    item_name: data.item_name,
                    member_id: data.member_id,
                    status: 'Prestado',
                    loan_date: '2026-05-29T12:00:00.000Z',
                    due_date: null
                };
            }
            async findById(id: string) {
                if (id === 'active-loan-id') {
                    return {
                        id: 'active-loan-id',
                        item_name: 'Pelota',
                        member_id: 'pleno-id',
                        status: 'Prestado',
                        loan_date: '2026-05-29T12:00:00.000Z',
                        due_date: null
                    };
                }
                if (id === 'cancelled-loan-id') {
                    return {
                        id: 'cancelled-loan-id',
                        item_name: 'Pelota',
                        member_id: 'pleno-id',
                        status: 'Cancelado',
                        loan_date: '2026-05-29T12:00:00.000Z',
                        due_date: '2026-05-29T13:00:00.000Z'
                    };
                }
                if (id === 'returned-loan-id') {
                    return {
                        id: 'returned-loan-id',
                        item_name: 'Pelota',
                        member_id: 'pleno-id',
                        status: 'Devuelto',
                        loan_date: '2026-05-29T12:00:00.000Z',
                        due_date: '2026-05-29T14:00:00.000Z'
                    };
                }
                return null;
            }
            async updateStatus(id: string, status: string, dueDate?: string) {
                return {
                    id,
                    item_name: 'Pelota',
                    member_id: 'pleno-id',
                    status,
                    loan_date: '2026-05-29T12:00:00.000Z',
                    due_date: dueDate || null
                };
            }
        }
    };
});

describe('EquipmentLoan API Integration Tests', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('POST /api/v1/equipment-loans', () => {
        it('debe registrar un préstamo de equipo de forma exitosa y retornar 201', async () => {
            const payload: CreateEquipmentLoanRequest = {
                member_id: 'pleno-id',
                item_name: 'Pelota de fútbol'
            };

            const response = await app.inject({
                method: 'POST',
                url: '/api/v1/equipment-loans',
                payload
            });

            expect(response.statusCode).toBe(201);
            const body = JSON.parse(response.payload);
            expect(body.data.id).toBe('new-loan-id');
            expect(body.data.item_name).toBe('Pelota de fútbol');
            expect(body.data.status).toBe('Prestado');
        });

        it('debe retornar 403 si el socio es de tipo Cadete', async () => {
            const payload: CreateEquipmentLoanRequest = {
                member_id: 'cadete-id',
                item_name: 'Raqueta de tenis'
            };

            const response = await app.inject({
                method: 'POST',
                url: '/api/v1/equipment-loans',
                payload
            });

            expect(response.statusCode).toBe(403);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('Los socios Cadete tienen prohibido solicitar material');
        });

        it('debe retornar 404 si el socio no existe', async () => {
            const payload: CreateEquipmentLoanRequest = {
                member_id: 'non-existent-id',
                item_name: 'Pelota de fútbol'
            };

            const response = await app.inject({
                method: 'POST',
                url: '/api/v1/equipment-loans',
                payload
            });

            expect(response.statusCode).toBe(404);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('No existe un socio con ese ID');
        });

        it('debe retornar 403 si el socio no es de tipo Pleno o Honorario', async () => {
            const payload: CreateEquipmentLoanRequest = {
                member_id: 'adherente-id',
                item_name: 'Pelota de fútbol'
            };

            const response = await app.inject({
                method: 'POST',
                url: '/api/v1/equipment-loans',
                payload
            });

            expect(response.statusCode).toBe(403);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('Solo los socios Pleno o Honorario pueden solicitar préstamos');
        });
    });

    describe('PATCH /api/v1/equipment-loans/:id/status', () => {
        it('debe actualizar el estado de un préstamo existente de forma exitosa y retornar 200', async () => {
            const payload: UpdateEquipmentLoanRequest = {
                status: 'Devuelto'
            };

            const response = await app.inject({
                method: 'PATCH',
                url: '/api/v1/equipment-loans/active-loan-id/status',
                payload
            });

            expect(response.statusCode).toBe(200);
            const body = JSON.parse(response.payload);
            expect(body.data.id).toBe('active-loan-id');
            expect(body.data.status).toBe('Devuelto');
            expect(body.data.due_date).not.toBeNull();
        });

        it('debe retornar 400 si el préstamo ya se encuentra cerrado y no puede modificarse', async () => {
            const payload: UpdateEquipmentLoanRequest = {
                status: 'Dañado'
            };

            const response = await app.inject({
                method: 'PATCH',
                url: '/api/v1/equipment-loans/returned-loan-id/status',
                payload
            });

            expect(response.statusCode).toBe(400);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('El préstamo ya está cerrado y no puede modificarse');
        });
    });

    describe('PATCH /api/v1/equipment-loans/:id/cancel', () => {
        it('debe cancelar un préstamo existente de forma exitosa y retornar 200', async () => {
            const response = await app.inject({
                method: 'PATCH',
                url: '/api/v1/equipment-loans/active-loan-id/cancel'
            });

            expect(response.statusCode).toBe(200);
            const body = JSON.parse(response.payload);
            expect(body.data.id).toBe('active-loan-id');
            expect(body.data.status).toBe('Cancelado');
        });

        it('debe retornar 400 si el préstamo ya se encuentra cancelado', async () => {
            const response = await app.inject({
                method: 'PATCH',
                url: '/api/v1/equipment-loans/cancelled-loan-id/cancel'
            });

            expect(response.statusCode).toBe(400);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('El préstamo ya se encuentra cancelado');
        });
    });
});
