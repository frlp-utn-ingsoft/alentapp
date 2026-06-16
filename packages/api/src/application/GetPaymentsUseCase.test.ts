import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GetPaymentsUseCase } from './GetPaymentsUseCase.js';
import { PaymentRepository } from '../domain/PaymentRepository.js';

describe('GetPaymentsUseCase', () => {
    // 1. MOCKS DE DEPENDENCIAS:
    // Se crea un mock del repositorio de pagos para aislar la prueba de la base de datos real.
    const mockPaymentRepo = {
        findAll: vi.fn(),
    } as unknown as PaymentRepository;

    // Se inyecta el mock en el constructor del caso de uso.
    const useCase = new GetPaymentsUseCase(mockPaymentRepo);

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('debe retornar todos los pagos provistos por el repositorio', async () => {
        // --- ARRANGE ---
        // Se define el conjunto simulado de pagos que devolvería el repositorio.
        const mockPayments = [
            {
                id: 'pago-1',
                amount: 3000,
                month: 5,
                year: 2026,
                due_date: '2026-05-31',
                status: 'Pending',
                member_id: 'socio-1',
                member_name: 'Juan Pérez'
            },
            {
                id: 'pago-2',
                amount: 5000,
                month: 5,
                year: 2026,
                due_date: '2026-05-31',
                status: 'Paid',
                member_id: 'socio-2',
                member_name: 'María López'
            }
        ];
        vi.mocked(mockPaymentRepo.findAll).mockResolvedValueOnce(mockPayments as any);

        // --- ACT ---
        // Se ejecuta el caso de uso.
        const result = await useCase.execute();

        // --- ASSERT ---
        // Se verifica que se haya llamado al método findAll del repositorio.
        expect(mockPaymentRepo.findAll).toHaveBeenCalled();
        // Se comprueba que el resultado devuelto corresponda con la respuesta del mock.
        expect(result).toEqual(mockPayments);
    });
});
