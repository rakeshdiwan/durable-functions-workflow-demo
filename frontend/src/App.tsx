import React, { useEffect, useState } from "react";
import { startOrder, sendEvent, getStatus } from "./api/client";

export const App: React.FC = () => {
  const [orderId, setOrderId] = useState("");
  const [instanceId, setInstanceId] = useState("");
  const [instanceIdInput, setInstanceIdInput] = useState("");
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [status, setStatus] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("df-demo:lastInstanceId");
    if (saved) {
      setInstanceId(saved);
      setInstanceIdInput(saved);
    }
  }, []);

  useEffect(() => {
    if (instanceId) {
      window.localStorage.setItem("df-demo:lastInstanceId", instanceId);
    }
  }, [instanceId]);

  async function handleStart() {
    setLoading(true);
    try {
      const result = await startOrder(orderId || `order-${Date.now()}`, simulateFailure);
      const newInstanceId = result.id || result.instanceId || "";
      setInstanceId(newInstanceId);
      setInstanceIdInput(newInstanceId);
      setStatus(result);
    } finally {
      setLoading(false);
    }
  }

  async function handleLoadInstance() {
    const trimmed = instanceIdInput.trim();
    if (!trimmed) return;
    setLoading(true);
    try {
      setInstanceId(trimmed);
      const newStatus = await getStatus(trimmed);
      setStatus(newStatus);
    } finally {
      setLoading(false);
    }
  }

  async function handleEvent(eventName: string) {
    if (!instanceId) return;
    setLoading(true);
    try {
      await sendEvent(instanceId, eventName);
      const newStatus = await getStatus(instanceId);
      setStatus(newStatus);
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh() {
    if (!instanceId) return;
    setLoading(true);
    try {
      const newStatus = await getStatus(instanceId);
      setStatus(newStatus);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "2rem", maxWidth: 960, margin: "0 auto" }}>
      <h1>Durable Order Workflow Demo</h1>
      <section style={{ marginBottom: "1.5rem" }}>
        <h2>Create Order</h2>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Order ID (optional)"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            style={{ flex: 1, padding: "0.5rem" }}
          />
          <label style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
            />
            Simulate failure
          </label>
          <button onClick={handleStart} disabled={loading} style={{ padding: "0.5rem 1rem" }}>
            Start
          </button>
        </div>
        {instanceId && (
          <p style={{ marginTop: "0.5rem" }}>
            Instance ID: <code>{instanceId}</code>
          </p>
        )}
      </section>

      <section style={{ marginBottom: "1.5rem" }}>
        <h2>Attach to existing workflow</h2>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Paste existing instanceId"
            value={instanceIdInput}
            onChange={(e) => setInstanceIdInput(e.target.value)}
            style={{ flex: 1, padding: "0.5rem" }}
          />
          <button onClick={handleLoadInstance} disabled={loading || !instanceIdInput.trim()} style={{ padding: "0.5rem 1rem" }}>
            Load
          </button>
        </div>
        <p style={{ marginTop: "0.5rem", color: "#4b5563" }}>
          Tip: this will also enable the action buttons below for that instance.
        </p>
      </section>

      <section style={{ marginBottom: "1.5rem" }}>
        <h2>Workflow Actions</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          <button disabled={!instanceId || loading} onClick={() => handleEvent("SupervisorApproved")}>
            Approve
          </button>
          <button disabled={!instanceId || loading} onClick={() => handleEvent("DriverAssigned")}>
            Assign driver
          </button>
          <button disabled={!instanceId || loading} onClick={() => handleEvent("DriverAccepted")}>
            Driver accepts
          </button>
          <button disabled={!instanceId || loading} onClick={() => handleEvent("PickupCompleted")}>
            Pickup
          </button>
          <button disabled={!instanceId || loading} onClick={() => handleEvent("DeliveryCompleted")}>
            Deliver
          </button>
          <button disabled={!instanceId || loading} onClick={handleRefresh}>
            Refresh status
          </button>
        </div>
      </section>

      <section>
        <h2>Status</h2>
        {loading && <p>Loading...</p>}
        {!loading && status && (
          <pre
            style={{
              background: "#111827",
              color: "#e5e7eb",
              padding: "1rem",
              borderRadius: "0.5rem",
              fontSize: "0.85rem",
              overflow: "auto"
            }}
          >
            {JSON.stringify(status, null, 2)}
          </pre>
        )}
        {!loading && !status && <p>No status yet.</p>}
      </section>
    </div>
  );
};

