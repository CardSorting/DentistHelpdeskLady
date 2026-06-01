import { calculateDashboardMetrics } from "../domain/revenueMetrics.js";

export class DashboardMetricsService {
  constructor({ store }) {
    this.store = store;
  }

  getMetrics() {
    return calculateDashboardMetrics(this.store.getSnapshot());
  }
}