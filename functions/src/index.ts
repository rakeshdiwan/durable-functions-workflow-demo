import * as df from "durable-functions";
import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";

import orderWorkflow, { OrderWorkflowInput } from "./orchestrators/orderWorkflow";
import createTrip from "./activities/createTrip";
import completeOrder from "./activities/completeOrder";

// Orchestrator + activities (Durable Functions Node model v4)
df.app.orchestration("orderWorkflow", orderWorkflow);
df.app.activity("createTrip", { handler: createTrip });
df.app.activity("completeOrder", { handler: completeOrder });

// HTTP: start orchestration
app.http("start-order", {
  route: "start-order",
  methods: ["POST"],
  extraInputs: [df.input.durableClient()],
  handler: async (req: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> => {
    const client = df.getClient(context);
    const body = (await req.json().catch(() => ({}))) as Partial<OrderWorkflowInput>;

    const orderId = body.orderId ?? `order-${Date.now()}`;
    const instanceId = await client.startNew("orderWorkflow", { input: { orderId, simulateFailure: body.simulateFailure } });

    return {
      status: 202,
      jsonBody: {
        instanceId,
        orderId,
        urls: {
          status: `/api/instances/${instanceId}/status`,
          raiseEvent: `/api/instances/${instanceId}/raise-event`
        }
      }
    };
  }
});

// HTTP: raise external event
app.http("raise-event", {
  route: "instances/{instanceId}/raise-event",
  methods: ["POST"],
  extraInputs: [df.input.durableClient()],
  handler: async (req: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> => {
    const client = df.getClient(context);
    const instanceId = (req as any).params?.instanceId as string;
    const body = (await req.json().catch(() => ({}))) as { eventName?: string; data?: unknown };

    if (!body.eventName) {
      return { status: 400, jsonBody: { error: "eventName is required" } };
    }

    await client.raiseEvent(instanceId, body.eventName, body.data ?? null);
    return { status: 202, jsonBody: { instanceId, eventName: body.eventName } };
  }
});

// HTTP: get orchestration status
app.http("get-status", {
  route: "instances/{instanceId}/status",
  methods: ["GET"],
  extraInputs: [df.input.durableClient()],
  handler: async (req: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> => {
    const client = df.getClient(context);
    const instanceId = (req as any).params?.instanceId as string;

    const status = await client.getStatus(instanceId);
    return { status: 200, jsonBody: status };
  }
});

