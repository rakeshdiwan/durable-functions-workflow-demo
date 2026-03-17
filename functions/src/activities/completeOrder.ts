import { InvocationContext } from "@azure/functions";

type CompleteOrderInput = { orderId: string; tripId: string };

export type CompleteOrderResult = {
  activity: "completeOrder";
  activityVersion: string;
  invocationId: string;
  startedAtUtc: string;
  completedAtUtc: string;
  input: CompleteOrderInput;
  output: { completed: true };
};

const ACTIVITY_VERSION = "1.0.0";

export default async function completeOrder(
  input: CompleteOrderInput,
  context: InvocationContext
): Promise<CompleteOrderResult> {
  const { orderId, tripId } = input;
  const startedAtUtc = new Date().toISOString();

  context.log("completeOrder called", {
    invocationId: context.invocationId,
    input: { orderId, tripId }
  });

  // Placeholder: mark the order as completed in storage.

  const completedAtUtc = new Date().toISOString();
  const result: CompleteOrderResult = {
    activity: "completeOrder",
    activityVersion: ACTIVITY_VERSION,
    invocationId: context.invocationId,
    startedAtUtc,
    completedAtUtc,
    input,
    output: { completed: true }
  };

  context.log("completeOrder completed", { invocationId: context.invocationId, result });
  return result;
}

