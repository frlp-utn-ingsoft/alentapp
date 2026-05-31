import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { UpdateDisciplineRequest } from '@alentapp/shared';

// mockeo el repo de sanciones: 'discipline-1' existe, cualquier otro no
vi.mock('../infrastructure/PostgresDisciplineRepository.js', () => {
    const existing = {
        id: 'discipline-1',
        reason: 'Motivo viejo',
        start_date: '2026-05-01',
        end_date: '2026-05-10',
        is_total_suspension: false,
        member_id: 'member-1',
    };
    return {
        PostgresDisciplineRepository: class {
            async findById(id: string) { return id === 'discipline-1' ? existing : null; }
            async update(id: string, data: any) { return { ...existing, id, ...data }; }
            async findAll() { return []; }
            async save(data: any) { return { id: 'discipline-1', ...data }; }
            async softDelete(_id: string) { return; }
        }
    };
});

describe('Discipline API Integration Tests - PUT', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready(); // levanto la app una vez antes de los tests
    });

    afterAll(async () => {
        await app.close();
    });

    it('debe retornar 200 y la sanción actualizada si existe', async () => {
        const payload: UpdateDisciplineRequest = { reason: 'Motivo actualizado' };

        const response = await app.inject({
            method: 'PUT',
            url: '/api/v1/disciplines/discipline-1',
            payload,
        });

        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.payload);
        expect(body.data.reason).toBe('Motivo actualizado');
    });

    it('debe retornar 404 si la sanción no existe', async () => {
        const payload: UpdateDisciplineRequest = { reason: 'Motivo actualizado' };

        const response = await app.inject({
            method: 'PUT',
            url: '/api/v1/disciplines/no-existe',
            payload,
        });

        expect(response.statusCode).toBe(404);
        const body = JSON.parse(response.payload);
        expect(body.error).toBe('No existe una sanción con ese ID');
    });
});
