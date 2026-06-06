import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PaymentValidator } from './PaymentValidator.js';
import { MemberRepository } from '../MemberRepository.js';
import { PaymentRepository } from '../PaymentRepository.js';

describe('PaymentValidator', () => {
    const mockMemberRepo = {
        findById: vi.fn(),
    } as unknown as MemberRepository;

    const mockPaymentRepo = {
        findById: vi.fn(),
    } as unknown as PaymentRepository;

    const validator = new PaymentValidator(mockMemberRepo, mockPaymentRepo);

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('validateAmount', () => {
        it('debe pasar si el monto es mayor a cero', () => {
            expect(() => validator.validateAmount(100)).not.toThrow();
        });

        it('debe lanzar error si el monto es nulo o undefined', () => {
            expect(() => validator.validateAmount(null as any)).toThrow('El monto es requerido');
            expect(() => validator.validateAmount(undefined as any)).toThrow('El monto es requerido');
        });

        it('debe lanzar error si el monto es menor o igual a cero', () => {
            expect(() => validator.validateAmount(0)).toThrow('El monto debe ser mayor a cero');
            expect(() => validator.validateAmount(-50)).toThrow('El monto debe ser mayor a cero');
        });
    });

    describe('validateMonth', () => {
        it('debe pasar si el mes está entre 1 y 12', () => {
            expect(() => validator.validateMonth(1)).not.toThrow();
            expect(() => validator.validateMonth(12)).not.toThrow();
        });

        it('debe lanzar error si el mes es nulo o undefined', () => {
            expect(() => validator.validateMonth(null as any)).toThrow('El mes es requerido');
            expect(() => validator.validateMonth(undefined as any)).toThrow('El mes es requerido');
        });

        it('debe lanzar error si el mes es menor a 1 o mayor a 12', () => {
            expect(() => validator.validateMonth(0)).toThrow('El mes debe estar entre 1 y 12');
            expect(() => validator.validateMonth(13)).toThrow('El mes debe estar entre 1 y 12');
        });
    });

    describe('validateYear', () => {
        it('debe pasar si el año es mayor o igual a 1900', () => {
            expect(() => validator.validateYear(2026)).not.toThrow();
        });

        it('debe lanzar error si el año es nulo o undefined', () => {
            expect(() => validator.validateYear(null as any)).toThrow('El año es requerido');
            expect(() => validator.validateYear(undefined as any)).toThrow('El año es requerido');
        });

        it('debe lanzar error si el año es menor a 1900', () => {
            expect(() => validator.validateYear(1899)).toThrow('El año es inválido');
        });
    });

    describe('validateMemberExists', () => {
        it('debe pasar si el socio existe', async () => {
            vi.mocked(mockMemberRepo.findById).mockResolvedValueOnce({ id: 'socio-123' } as any);
            await expect(validator.validateMemberExists('socio-123')).resolves.not.toThrow();
            expect(mockMemberRepo.findById).toHaveBeenCalledWith('socio-123');
        });

        it('debe lanzar error si el socio ID no es provisto', async () => {
            await expect(validator.validateMemberExists('')).rejects.toThrow('El ID del socio es requerido');
        });

        it('debe lanzar error si el socio no existe', async () => {
            vi.mocked(mockMemberRepo.findById).mockResolvedValueOnce(null);
            await expect(validator.validateMemberExists('socio-inexistente')).rejects.toThrow('No existe un socio con ese ID');
        });
    });

    describe('validateCanUpdate', () => {
        it('debe pasar si el pago existe y está en estado Pending', async () => {
            vi.mocked(mockPaymentRepo.findById).mockResolvedValueOnce({ id: 'pago-1', status: 'Pending' } as any);
            await expect(validator.validateCanUpdate('pago-1')).resolves.not.toThrow();
        });

        it('debe lanzar error si el pago no existe', async () => {
            vi.mocked(mockPaymentRepo.findById).mockResolvedValueOnce(null);
            await expect(validator.validateCanUpdate('pago-inexistente')).rejects.toThrow('No existe un pago con ese ID');
        });

        it('debe lanzar error si el pago ya fue cobrado', async () => {
            vi.mocked(mockPaymentRepo.findById).mockResolvedValueOnce({ id: 'pago-1', status: 'Paid' } as any);
            await expect(validator.validateCanUpdate('pago-1')).rejects.toThrow('El pago ya fue confirmado y no puede modificarse');
        });

        it('debe lanzar error si el pago está cancelado', async () => {
            vi.mocked(mockPaymentRepo.findById).mockResolvedValueOnce({ id: 'pago-1', status: 'Canceled' } as any);
            await expect(validator.validateCanUpdate('pago-1')).rejects.toThrow('El pago está cancelado y no puede modificarse');
        });
    });

    describe('validateCanCancel', () => {
        it('debe pasar si el pago existe y está en estado Pending', async () => {
            vi.mocked(mockPaymentRepo.findById).mockResolvedValueOnce({ id: 'pago-1', status: 'Pending' } as any);
            await expect(validator.validateCanCancel('pago-1')).resolves.not.toThrow();
        });

        it('debe lanzar error si el pago no existe', async () => {
            vi.mocked(mockPaymentRepo.findById).mockResolvedValueOnce(null);
            await expect(validator.validateCanCancel('pago-inexistente')).rejects.toThrow('No existe un pago con ese ID');
        });

        it('debe lanzar error si el pago ya está pagado', async () => {
            vi.mocked(mockPaymentRepo.findById).mockResolvedValueOnce({ id: 'pago-1', status: 'Paid' } as any);
            await expect(validator.validateCanCancel('pago-1')).rejects.toThrow('No se puede cancelar un pago ya confirmado');
        });

        it('debe lanzar error si el pago ya está cancelado', async () => {
            vi.mocked(mockPaymentRepo.findById).mockResolvedValueOnce({ id: 'pago-1', status: 'Canceled' } as any);
            await expect(validator.validateCanCancel('pago-1')).rejects.toThrow('El pago ya se encuentra cancelado');
        });
    });
});
