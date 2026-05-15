import { EquipmentLoanDTO, EquipmentLoanStatus } from '@alentapp/shared';

export interface EquipmentLoanRepository {
  save(loan: Omit<EquipmentLoanDTO, 'id' | 'status' | 'loan_date' | 'due_date'>): Promise<EquipmentLoanDTO>;
  findById(id: string): Promise<EquipmentLoanDTO | null>;
  updateStatus(id: string, status: EquipmentLoanStatus, dueDate?: string): Promise<EquipmentLoanDTO>;
  findAll(): Promise<EquipmentLoanDTO[]>;
}
