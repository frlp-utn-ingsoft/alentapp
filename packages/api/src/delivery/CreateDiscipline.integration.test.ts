import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { CreateDisciplineRequest } from '@alentapp/shared';

// Mockeamos el repo de sanciones para que la API funcione sin tocar la DB real.
// Así testeamos la integración del ciclo completo: Fastify -> Controller -> UseCase -> Validator
vi.mock('../infrastructure/PostgresDisciplineRepository.js', () => {
    return {
        PostgresDisciplineRepository: class {
            async save(data: any) { return { id: 'discipline-1', ...data }; }
            async findById(_id: string) { return null; }
            async findAll() { return []; }
            async update(id: string, data: any) { return { id, ...data }; }
            async softDelete(_id: string) { return; }
        }
    };
});

// Mockeamos el repo de socios: el socio 'member-1' existe, cualquier otro no.
// Lo necesitamos porque el alta de sanción valida que el socio exista.
vi.mock('../infrastructure/PostgresMemberRepository.js', () => {
    return {
        PostgresMemberRepository: class {
            async findById(id: string) { return id === 'member-1' ? { id: 'member-1', name: 'Socio Test' } : null; }
            async findByDni(_dni: string) { return null; }
            async findAll() { return []; }
            async create(data: any) { return { id: 'member-1', ...data }; }
            async update(id: string, data: any) { return { id, ...data }; }
            async delete(_id: string) { return; }
        }
    };
});

describe('Discipline API Integration Tests - POST', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready(); // Esperamos a que carguen todos los plugins (CORS, etc.)
    });

    afterAll(async () => {
        await app.close();
    });

    it('debe retornar 201 y crear la sanción si los datos son válidos y el socio existe', async () => {
        const payload: CreateDisciplineRequest = {
            reason: 'Conducta antideportiva',
            start_date: '2026-05-01',
            end_date: '2026-05-10',
            is_total_suspension: false,
            member_id: 'member-1',
        };

        const response = await app.inject({
            method: 'POST',
            url: '/api/v1/disciplines',
            payload,
        });

        expect(response.statusCode).toBe(201);
        const body = JSON.parse(response.payload);
        expect(body.data.id).toBeDefined();
        expect(body.data.reason).toBe('Conducta antideportiva');
    });

    it('debe atravesar la capa de validación y retornar 404 si el socio no existe', async () => {
        const payload: CreateDisciplineRequest = {
            reason: 'Conducta antideportiva',
            start_date: '2026-05-01',
            end_date: '2026-05-10',
            is_total_suspension: false,
            member_id: 'socio-inexistente',
        };

        const response = await app.inject({
            method: 'POST',
            url: '/api/v1/disciplines',
            payload,
        });

        expect(response.statusCode).toBe(404);
        const body = JSON.parse(response.payload);
        expect(body.error).toBe('No existe un socio con ese ID');
    });
});
