import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { CreateEnrollmentRequest } from '@alentapp/shared';

vi.mock('../infrastructure/PostgresEnrollmentRepository.js', () => {
    return {
        PostgresEnrollmentRepository: class {
            async findAll() { return []; }
            async findById(id: string) { 
                if (id === '1') return { id: '1', member_id: 'member-1', sport_id: 'sport-1', is_active: true };
                return null; 
            }
            async findByMemberAndSport(memberId: string, sportId: string) { 
                if (memberId === 'member-1' && sportId === 'sport-1') return { id: 'enroll-1', member_id: memberId, sport_id: sportId };
                return null;
            }
            async countActiveBySport(sportId: string) {
                if (sportId === 'sport-full') return 10; // supongamos que el max es 10
                return 0;
            }
            async create(data: any) { return { id: 'new-enrollment', ...data }; }
            async update(id: string, data: any) { return { id, ...data }; }
            async delete(id: string) { return; }
            async softDelete(id: string) { return; }
        }
    };
});

// Mock repositories para Member y Sport para validación de UseCase
vi.mock('../infrastructure/PostgresMemberRepository.js', () => ({
    PostgresMemberRepository: class {
        async findById(id: string) { return id === 'member-1' || id === 'member-new' ? { id, name: 'Socio' } : null; }
    }
}));

vi.mock('../infrastructure/PostgresSportRepository.js', () => ({
    PostgresSportRepository: class {
        async findActiveById(id: string) { 
            if (id === 'sport-1' || id === 'sport-new') return { id, name: 'Deporte', max_capacity: 10 };
            if (id === 'sport-full') return { id, name: 'Lleno', max_capacity: 10 };
            return null; 
        }
    }
}));

describe('Enrollment API Integration Tests - Create', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('POST /api/v1/enrollments', () => {
        it('debe retornar 201 y crear la inscripción', async () => {
            const payload: CreateEnrollmentRequest = {
                member_id: 'member-new',
                sport_id: 'sport-new'
            };

            const response = await app.inject({
                method: 'POST',
                url: '/api/v1/enrollments',
                payload
            });

            expect(response.statusCode).toBe(201);
            const body = JSON.parse(response.payload);
            expect(body.data.member_id).toBe('member-new');
            expect(body.data.sport_id).toBe('sport-new');
        });

        it('debe retornar 409 si el socio ya está inscripto', async () => {
            const payload: CreateEnrollmentRequest = {
                member_id: 'member-1',
                sport_id: 'sport-1'
            };

            const response = await app.inject({
                method: 'POST',
                url: '/api/v1/enrollments',
                payload
            });

            expect(response.statusCode).toBe(409);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('El socio ya está inscripto en este deporte');
        });

        it('debe retornar 409 si el deporte alcanzó el cupo máximo', async () => {
            const payload: CreateEnrollmentRequest = {
                member_id: 'member-new',
                sport_id: 'sport-full'
            };

            const response = await app.inject({
                method: 'POST',
                url: '/api/v1/enrollments',
                payload
            });

            expect(response.statusCode).toBe(409);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('El deporte "Lleno" ya alcanzó su cupo máximo de 10 inscriptos');
        });

        it('debe retornar 404 si el miembro no existe', async () => {
            const payload: CreateEnrollmentRequest = {
                member_id: 'member-inexistente',
                sport_id: 'sport-1'
            };

            const response = await app.inject({
                method: 'POST',
                url: '/api/v1/enrollments',
                payload
            });

            expect(response.statusCode).toBe(404);
            const body = JSON.parse(response.payload);
            expect(body.error).toBe('No existe un socio con ese ID');
        });
    });

    describe('PUT /api/v1/enrollments/:id', () => {
        it('debe devolver status 200 y actualizar la inscripción', async () => {
            const response = await app.inject({
                method: 'PUT',
                url: '/api/v1/enrollments/1',
                payload: {
                    is_active: false
                }
            });
            expect(response.statusCode).toBe(200);
        });
    });

    describe('DELETE /api/v1/enrollments/:id', () => {
        it('debe devolver status 204 y eliminar la inscripción correctamente', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/api/v1/enrollments/1'
            });
            expect(response.statusCode).toBe(204);
            expect(response.payload).toBe('');
        });
    });
});
