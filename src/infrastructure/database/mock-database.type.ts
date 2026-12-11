import type { IDelivery } from "../../delivery/delivery.interface.ts"
import type { IPickup } from "../../pickup/pickup.interface.ts"

export type MockDatabase = {
    deliveries: IDelivery[],
    pickups: IPickup[],
    incidents: Array<Record<string,unknown>>,
    complaints: Array<Record<string,unknown>>,
    humanInterventionRequests: Array<Record<string,unknown>>,
}