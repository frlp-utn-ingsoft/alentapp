import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/client/client.js';
import { EquipmentLoanRepository } from '../domain/EquipmentLoanRepository.js';
import { EquipmentLoanDTO, EquipmentLoanStatus } from '@alentapp/shared';

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is not set');
}

const prisma = new PrismaClient({
    adapter: new PrismaPg(process.env.DATABASE_URL),
});

type DBEquipmentLoan = {
    id: string;
    item_name: string;
    status: 'Prestado' | 'Devuelto' | 'Dañado' | 'Cancelado';
    loan_date: Date;
    due_date: Date | null;
    member_id: string;
};

export class PostgresEquipmentLoanRepository implements EquipmentLoanRepository {
    async save(data: Omit<EquipmentLoanDTO, 'id' | 'status' | 'loan_date' | 'due_date'>): Promise<EquipmentLoanDTO> {
        const loan = await prisma.equipmentLoan.create({
            data: {
                item_name: data.item_name,
                member_id: data.member_id,
                status: 'Prestado',
            },
        });

        return this.mapToDTO(loan as unknown as DBEquipmentLoan);
    }

    async findById(id: string): Promise<EquipmentLoanDTO | null> {
        const loan = await prisma.equipmentLoan.findUnique({
            where: { id },
        });

        return loan ? this.mapToDTO(loan as unknown as DBEquipmentLoan) : null;
    }

    async updateStatus(id: string, status: EquipmentLoanStatus, dueDate?: string): Promise<EquipmentLoanDTO> {
        const loan = await prisma.equipmentLoan.update({
            where: { id },
            data: {
                status: status,
                ...(dueDate && { due_date: new Date(dueDate) }),
            },
        });

        return this.mapToDTO(loan as unknown as DBEquipmentLoan);
    }

    async findAll(): Promise<EquipmentLoanDTO[]> {
        const loans = await prisma.equipmentLoan.findMany({
            include: {
                member: true,
            },
            orderBy: {
                loan_date: 'desc',
            },
        });

        return loans.map(l => ({
            ...this.mapToDTO(l as unknown as DBEquipmentLoan),
            member_name: (l as any).member.name,
        }));
    }

    private mapToDTO(loan: DBEquipmentLoan): EquipmentLoanDTO {
        return {
            id: loan.id,
            item_name: loan.item_name,
            status: loan.status as EquipmentLoanStatus,
            loan_date: loan.loan_date.toISOString(),
            due_date: loan.due_date ? loan.return_date.toISOString() : null,
            member_id: loan.member_id,
        };
    }
}