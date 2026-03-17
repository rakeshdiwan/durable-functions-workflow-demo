import { InvocationContext } from "@azure/functions";

type CreateTripInput = { orderId: string; simulateFailure?: boolean };

export type CreateTripResult = {
  activity: "createTrip";
  activityVersion: string;
  invocationId: string;
  startedAtUtc: string;
  completedAtUtc: string;
  input: CreateTripInput;
  output: { tripId: string };
};

const ACTIVITY_VERSION = "1.0.0";

export default async function createTrip(input: CreateTripInput, context: InvocationContext): Promise<CreateTripResult> {
  const { orderId, simulateFailure } = input;
  const startedAtUtc = new Date().toISOString();

  context.log("createTrip called", {
    invocationId: context.invocationId,
    input
  });

  // Placeholder: in a real app, this would create and persist a trip record.
  if (simulateFailure) {
    // First attempt could throw to demonstrate retries; we'll keep it simple for now.
    context.log("simulateFailure enabled (no-op for now)", { invocationId: context.invocationId });
  }

  const tripId = `trip-${orderId}`;
  const completedAtUtc = new Date().toISOString();

  const result: CreateTripResult = {
    activity: "createTrip",
    activityVersion: ACTIVITY_VERSION,
    invocationId: context.invocationId,
    startedAtUtc,
    completedAtUtc,
    input,
    output: { tripId }
  };

  context.log("createTrip completed", { invocationId: context.invocationId, result });
  return result;
}

