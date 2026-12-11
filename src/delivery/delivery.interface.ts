export interface IDelivery {
    id: string;
    driver: string;
    client: string;
    item: string;
    status: 'pending' | 'in_transit' | 'delivered' | 'failed';
    createdAt: Date | null;
    deliveredAt: Date | null;
    expectedDeliveryDate: Date | null;
}