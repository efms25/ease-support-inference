import type { IDelivery } from "../../delivery/delivery.interface.ts";
import type { IPickup } from "../../pickup/pickup.interface.ts";
import type { MockDatabase } from "./mock-database.type.ts";


const seedDelivery: IDelivery[] = [
  {
    id: "del-001",
    driver: "John Smith",
    client: "Acme Corporation",
    item: "Laptop Dell Latitude 5540",
    status: "pending",
    createdAt: new Date("2026-12-10T08:00:00"),
    deliveredAt: null as unknown as Date,
    expectedDeliveryDate: new Date("2026-12-12T18:00:00"),
  },
  {
    id: "del-002",
    driver: "Michael Brown",
    client: "Tech Solutions Inc.",
    item: "Wireless Keyboard",
    status: "in_transit",
    createdAt: new Date("2026-12-09T09:30:00"),
    deliveredAt: null as unknown as Date,
    expectedDeliveryDate: new Date("2026-12-11T17:00:00"),
  },
  {
    id: "del-003",
    driver: "Robert Wilson",
    client: "Global Trade Ltd.",
    item: 'Office Monitor 27"',
    status: "delivered",
    createdAt: new Date("2026-12-08T10:00:00"),
    deliveredAt: new Date("2026-12-10T14:30:00"),
    expectedDeliveryDate: new Date("2026-12-11T18:00:00"),
  },
  {
    id: "del-004",
    driver: "David Johnson",
    client: "Smart Business",
    item: "Industrial Printer",
    status: "failed",
    createdAt: new Date("2026-12-07T11:00:00"),
    deliveredAt: null as unknown as Date,
    expectedDeliveryDate: new Date("2026-12-09T16:00:00"),
  },
  {
    id: "del-005",
    driver: "James Taylor",
    client: "Acme Corporation",
    item: "Network Router",
    status: "pending",
    createdAt: new Date("2026-12-11T08:15:00"),
    deliveredAt: null as unknown as Date,
    expectedDeliveryDate: new Date("2026-12-13T12:00:00"),
  },
  {
    id: "del-006",
    driver: "Daniel Anderson",
    client: "Digital Commerce",
    item: "Barcode Scanner",
    status: "in_transit",
    createdAt: new Date("2026-12-10T07:45:00"),
    deliveredAt: null as unknown as Date,
    expectedDeliveryDate: new Date("2026-12-11T19:00:00"),
  },
  {
    id: "del-007",
    driver: "Christopher Lee",
    client: "Retail Partners",
    item: "Thermal Printer",
    status: "delivered",
    createdAt: new Date("2026-12-06T09:00:00"),
    deliveredAt: new Date("2026-12-08T15:20:00"),
    expectedDeliveryDate: new Date("2026-12-09T18:00:00"),
  },
  {
    id: "del-008",
    driver: "Matthew Harris",
    client: "Logistics Pro",
    item: "Packaging Materials",
    status: "failed",
    createdAt: new Date("2026-12-05T13:00:00"),
    deliveredAt: null as unknown as Date,
    expectedDeliveryDate: new Date("2026-12-07T17:00:00"),
  },
];

const seedPickup: IPickup[] = [
  {
    id: "pick-001",
    item: "Laptop Dell Latitude 5540",
    status: "pending",
    createdAt: new Date("2026-12-10T08:00:00"),
    completedAt: null as unknown as Date,
  },
  {
    id: "pick-002",
    item: "Wireless Keyboard",
    status: "in_progress",
    createdAt: new Date("2026-12-09T09:30:00"),
    completedAt: null as unknown as Date,
  },
  {
    id: "pick-003",
    item: 'Office Monitor 27"',
    status: "collected",
    createdAt: new Date("2026-12-08T10:00:00"),
    completedAt: new Date("2026-12-08T14:30:00"),
  },
  {
    id: "pick-004",
    item: "Industrial Printer",
    status: "failed",
    createdAt: new Date("2026-12-07T11:00:00"),
    completedAt: null as unknown as Date,
  },
  {
    id: "pick-005",
    item: "Network Router",
    status: "canceled",
    createdAt: new Date("2026-12-11T08:15:00"),
    completedAt: null as unknown as Date,
  },
  {
    id: "pick-006",
    item: "Barcode Scanner",
    status: "in_progress",
    createdAt: new Date("2026-12-10T07:45:00"),
    completedAt: null as unknown as Date,
  },
  {
    id: "pick-007",
    item: "Thermal Printer",
    status: "collected",
    createdAt: new Date("2026-12-06T09:00:00"),
    completedAt: new Date("2026-12-06T15:20:00"),
  },
  {
    id: "pick-008",
    item: "Packaging Materials",
    status: "failed",
    createdAt: new Date("2026-12-05T13:00:00"),
    completedAt: null as unknown as Date,
  },
];

export function createMockDb(): MockDatabase {
  return {
    deliveries: structuredClone(seedDelivery),
    pickups: structuredClone(seedPickup),
    incidents: [],
    complaints: [],
    humanInterventionRequests: [],
  };
}

export const mockDb = createMockDb();
