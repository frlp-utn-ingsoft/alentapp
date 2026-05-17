import { DisciplineDTO, CreateDisciplineRequest, UpdateDisciplineRequest } from '@alentapp/shared';

// Puerto de salida: el dominio define qué operaciones necesita,
// sin saber si atrás hay Postgres, Mongo o cualquier otra cosa.

export interface DisciplineRepository {
    save(discipline: CreateDisciplineRequest): Promise<DisciplineDTO>;
    findById(id: string): Promise<DisciplineDTO | null>;
    findAll(): Promise<DisciplineDTO[]>;
    update(id: string, data: UpdateDisciplineRequest): Promise<DisciplineDTO>;
    softDelete(id: string): Promise<void>;
}
