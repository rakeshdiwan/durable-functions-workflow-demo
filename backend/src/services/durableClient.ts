import axios from "axios";

export interface DurableClientConfig {
  baseUrl: string;
}

export class DurableClient {
  constructor(private readonly config: DurableClientConfig) {}

  async startOrder(orderId: string, simulateFailure?: boolean) {
    const url = `${this.config.baseUrl}/api/start-order`;
    const response = await axios.post(url, { orderId, simulateFailure });
    return response.data;
  }

  async raiseEvent(instanceId: string, eventName: string, data?: unknown) {
    const url = `${this.config.baseUrl}/api/instances/${instanceId}/raise-event`;
    const response = await axios.post(url, { eventName, data });
    return response.data;
  }

  async getStatus(instanceId: string) {
    const url = `${this.config.baseUrl}/api/instances/${instanceId}/status`;
    const response = await axios.get(url);
    return response.data;
  }
}

