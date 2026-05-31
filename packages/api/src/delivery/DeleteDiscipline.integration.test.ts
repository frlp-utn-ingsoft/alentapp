import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';

// mockeo el repo de sanciones: 'discipline-1' existe, cualquier otro no
vi.mock('../infrastructure/PostgresDisciplineRepository.js', () => {
    const existing = {
        id: 'discipline-1',
        reason: 'Conducta antideportiva',
        start_date: '2026-05-01',
        end_date: '2026-05-10',
        is_total_suspension: false,
        member_id: 'member-1',
    };
    return {
        PostgresDisciplineRepository: class {
            async findById(id: string) { return id === 'discipline-1' ? existing : null; }
            async softDelete(_id: string) { return; }
            async findAll() { return []; }
            async save(data: any) { return { id: 'discipline-1', ...data }; }
            async update(id: string, data: any) { return { ...existing, id, ...data }; }
        }
    };
});

describe('Discipline API Integration Tests - DELETE', () => {
    let app: FastifyInstance;

    beforeAll(async () => {
        app = buildApp();
        await app.ready(); // levanto la app una vez antes de los tests
    });

    afterAll(async () => {
        await app.close();
    });

    it('debe retornar 204 si la sanción existe y se da de baja', async () => {
        const response = await app.inject({
            method: 'DELETE',
            url: '/api/v1/disciplines/discipline-1',
        });

        expect(response.statusCode).toBe(204);
        expect(response.payload).toBe('');
    });

    it('debe retornar 404 si la sanción no existe', async () => {
        const response = await app.inject({
            method: 'DELETE',
            url: '/api/v1/disciplines/no-existe',
        });

        expect(response.statusCode).toBe(404);
        const body = JSON.parse(response.payload);
        expect(body.error).toBe('No existe una sanción con ese ID');
    });
});
