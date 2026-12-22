import { promise } from "zod";
import type { IDelivery } from "../delivery/delivery.interface.ts";
import type { MockDatabase } from "../infrastructure/database/mock-database.type.ts";
import type { IPickup } from "../pickup/pickup.interface.ts";
import type { IncidentType } from "../types/incident.type.ts";

export class TriageService {
  constructor(private readonly db: MockDatabase) {}

  async findDelivery(id: string): Promise<IDelivery> {
    const data = this.db.deliveries.find((f) => f.id === id);

    if (!data) {
      return Promise.reject("Not Found");
    }

    return Promise.resolve(data);
  }

  async findPickup(id: string): Promise<IPickup> {
    const data = this.db.pickups.find((f) => f.id === id);

    if (!data) {
      return Promise.reject("Not Found");
    }

    return Promise.resolve(data);
  }

  async registerPickupDelay(id: string, report: string, reportedAt: Date) {
    const pickup = this.db.pickups.find((f) => f.id === id);



    if (!pickup) {
      return Promise.reject("Not Found");
    }
    pickup.lateReport = report;
    pickup.lateReportAt = reportedAt;
    pickup.isLate = true;

    return Promise.resolve(true);
  }

  async registerIncident(
    refId: string,
    problemDescription: string,
    type: IncidentType,
  ): Promise<boolean> {
    try {
      const data = {
        refId,
        problemDescription,
        type,
      };

      this.db.incidents.push(data);

      return Promise.resolve(true);
    } catch (e) {
      Promise.reject(false);
      return false;
    }
  }

  async registerClientCompliant(
    client: string,
    compliant: string,
  ): Promise<boolean> {
    try {
      const data = {
        client,
        compliant,
      };

      this.db.complaints.push(data);

      return Promise.resolve(true);
    } catch (e) {
      Promise.reject(false);
      return false;
    }
  }

  async forwardHumanIntervention(
    messages: string[],
    justification: string,
    chatId: string,
    refId: string,
  ) {
    try {
      const data = {
        messages,
        justification,
        chatId,
        refId,
      };

      this.db.humanInterventionRequests.push(data);

      return Promise.resolve(true);
    } catch (e) {
      Promise.reject(false);
      return false;
    }
  }
}
