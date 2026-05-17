import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/client/client.js';
import { DisciplineRepository } from '../domain/DisciplineRepository.js';
import { DisciplineDTO, CreateDisciplineRequest, UpdateDisciplineRequest } from '@alentapp/shared';

const prisma = new PrismaClient({
    adapter: new PrismaPg(process.env.DATABASE_URL!),
});

type DBDiscipline = {
    id: string;
    reason: string;
    start_date: Date;
    end_date: Date;
    is_total_suspension: boolean;
    deleted_at: Date | null;
    member_id: string;
};

export class PostgresDisciplineRepository implements DisciplineRepository {

    async save(data: CreateDisciplineRequest): Promise<DisciplineDTO> {
        const discipline = await prisma.discipline.create({
            data: {
                reason: data.reason,
                start_date: new Date(data.start_date),
                end_date: new Date(data.end_date),
                is_total_suspension: data.is_total_suspension,
                member_id: data.member_id,
            },
        });
        return this.mapToDTO(discipline);
    }

    async findById(id: string): Promise<DisciplineDTO | null> {
        const discipline = await prisma.discipline.findFirst({
            where: { id, deleted_at: null },
        });
        return discipline ? this.mapToDTO(discipline) : null;
    }

    async findAll(): Promise<DisciplineDTO[]> {
        const disciplines = await prisma.discipline.findMany({
            where: { deleted_at: null },
        });
        return disciplines.map(this.mapToDTO);
    }

    async update(id: string, data: UpdateDisciplineRequest): Promise<DisciplineDTO> {
        const discipline = await prisma.discipline.update({
            where: { id },
            data: {
                ...(data.reason && { reason: data.reason }),
                ...(data.start_date && { start_date: new Date(data.start_date) }),
                ...(data.end_date && { end_date: new Date(data.end_date) }),
                ...(data.is_total_suspension !== undefined && { is_total_suspension: data.is_total_suspension }),
            },
        });
        return this.mapToDTO(discipline);
    }

    async softDelete(id: string): Promise<void> {
        await prisma.discipline.update({
            where: { id },
            data: { deleted_at: new Date() },
        });
    }

    private mapToDTO(discipline: DBDiscipline): DisciplineDTO {
        return {
            id: discipline.id,
            reason: discipline.reason,
            start_date: discipline.start_date.toISOString().split('T')[0],
            end_date: discipline.end_date.toISOString().split('T')[0],
            is_total_suspension: discipline.is_total_suspension,
            member_id: discipline.member_id,
        };
    }
}
