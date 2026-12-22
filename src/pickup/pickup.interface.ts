export interface IPickup {
    id: string,
    item: string,
    status: 'pending' | 'in_progress' | 'collected' | 'failed' | 'canceled',
    createdAt: Date | null,
    completedAt: Date | null,
    isLate?: boolean,
    lateReport?: string,
    lateReportAt?: Date
}