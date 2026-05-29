import { describe, it, expect } from 'vitest';
import { DisciplineValidator } from './DisciplineValidator.js';

describe('DisciplineValidator', () => {
    // El validator no tiene dependencias (reglas puras), así que no hace falta mockear nada
    const validator = new DisciplineValidator();

    describe('validateReason', () => {
        it('debe pasar correctamente si el motivo no está vacío', () => {
            expect(() => validator.validateReason('Conducta antideportiva')).not.toThrow();
        });

        it('debe lanzar un error si el motivo es una cadena vacía', () => {
            expect(() => validator.validateReason('')).toThrow('El motivo de la sanción no puede estar vacío');
        });

        it('debe lanzar un error si el motivo es solo espacios en blanco', () => {
            expect(() => validator.validateReason('   ')).toThrow('El motivo de la sanción no puede estar vacío');
        });
    });

    describe('validateDateRange', () => {
        it('debe pasar correctamente si end_date es posterior a start_date', () => {
            expect(() => validator.validateDateRange('2026-05-01', '2026-05-10')).not.toThrow();
        });

        it('debe lanzar un error si end_date es igual a start_date', () => {
            expect(() => validator.validateDateRange('2026-05-01', '2026-05-01')).toThrow('La fecha de fin debe ser posterior a la de inicio');
        });

        it('debe lanzar un error si end_date es anterior a start_date', () => {
            expect(() => validator.validateDateRange('2026-05-10', '2026-05-01')).toThrow('La fecha de fin debe ser posterior a la de inicio');
        });
    });
});
