import axios from "axios";

function defaultBackendBaseUrl() {
  // If the app is opened in a browser at http://localhost:3000, this becomes http://localhost:4000
  if (typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }
  return "http://localhost:4000";
}

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL || defaultBackendBaseUrl();

export async function startOrder(orderId: string, simulateFailure?: boolean) {
  const res = await axios.post(`${BASE_URL}/orders`, { orderId, simulateFailure });
  return res.data;
}

export async function sendEvent(instanceId: string, eventName: string) {
  const res = await axios.post(`${BASE_URL}/orders/${instanceId}/${eventNameMap[eventName] || ""}`.replace(/\/$/, ""), {});
  return res.data;
}

export async function getStatus(instanceId: string) {
  const res = await axios.get(`${BASE_URL}/orders/${instanceId}/status`);
  return res.data;
}

const eventNameMap: Record<string, string> = {
  SupervisorApproved: "approve",
  DriverAssigned: "assign-driver",
  DriverAccepted: "driver-accept",
  PickupCompleted: "pickup",
  DeliveryCompleted: "deliver"
};

