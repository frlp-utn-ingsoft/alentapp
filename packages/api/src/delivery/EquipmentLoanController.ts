import { FastifyRequest, FastifyReply } from 'fastify';
import { CreateEquipmentLoanUseCase } from '../application/CreateEquipmentLoanUseCase.js';
import { GetEquipmentLoansUseCase } from '../application/GetEquipmentLoansUseCase.js';
import { UpdateEquipmentLoanUseCase } from '../application/UpdateEquipmentLoanUseCase.js';
import { CancelEquipmentLoanUseCase } from '../application/CancelEquipmentLoanUseCase.js';
import { CreateEquipmentLoanRequest, UpdateEquipmentLoanRequest } from '@alentapp/shared';

export class EquipmentLoanController {
    constructor(
        private readonly createEquipmentLoanUseCase: CreateEquipmentLoanUseCase,
        private readonly getEquipmentLoansUseCase: GetEquipmentLoansUseCase,
        private readonly updateEquipmentLoanUseCase: UpdateEquipmentLoanUseCase,
        private readonly cancelEquipmentLoanUseCase: CancelEquipmentLoanUseCase,
    ) {}

    async getAll(_request: FastifyRequest, reply: FastifyReply) {
        try {
            const loans = await this.getEquipmentLoansUseCase.execute();
            return reply.status(200).send({ data: loans });
        } catch (error: any) {
            return reply.status(500).send({ error: error.message });
        }
    }

    async create(
        request: FastifyRequest<{ Body: CreateEquipmentLoanRequest }>,
        reply: FastifyReply,
    ) {
        try {
            const loan = await this.createEquipmentLoanUseCase.execute(request.body);
            return reply.status(201).send({ data: loan });
        } catch (error: any) {
            if (error.message.includes('No existe un socio')) {
                return reply.status(404).send({ error: error.message });
            }
            if (error.message.includes('prohibido') || error.message.includes('Solo los socios')) {
                return reply.status(403).send({ error: error.message });
            }
            const badRequestMessages = ['requerido'];
            if (badRequestMessages.some(msg => error.message.includes(msg))) {
                return reply.status(400).send({ error: error.message });
            }
            return reply.status(500).send({ error: "Error interno, reintente más tarde" });
        }
    }

    async updateStatus(
        request: FastifyRequest<{ Params: { id: string }; Body: UpdateEquipmentLoanRequest }>,
        reply: FastifyReply,
    ) {
        try {
            const { id } = request.params;
            const loan = await this.updateEquipmentLoanUseCase.execute(id, request.body);
            return reply.status(200).send({ data: loan });
        } catch (error: any) {
            if (error.message.includes('No existe un préstamo')) {
                return reply.status(404).send({ error: error.message });
            }
            return reply.status(400).send({ error: error.message });
        }
    }

    async cancel(
        request: FastifyRequest<{ Params: { id: string } }>,
        reply: FastifyReply,
    ) {
        try {
            const { id } = request.params;
            const loan = await this.cancelEquipmentLoanUseCase.execute(id);
            return reply.status(200).send({ data: loan });
        } catch (error: any) {
            if (error.message.includes('No existe un préstamo')) {
                return reply.status(404).send({ error: error.message });
            }
            return reply.status(400).send({ error: error.message });
        }
    }
}