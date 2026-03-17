import { OrchestrationContext, OrchestrationHandler } from "durable-functions";
import type { CreateTripResult } from "../activities/createTrip";
import type { CompleteOrderResult } from "../activities/completeOrder";

export interface OrderWorkflowInput {
  orderId: string;
  simulateFailure?: boolean;
}

export const ORDER_WORKFLOW_VERSION = "1.0.0";

export enum OrderState {
  OrderCreated = "OrderCreated",
  SupervisorApproved = "SupervisorApproved",
  TripCreated = "TripCreated",
  DriverAssigned = "DriverAssigned",
  DriverAccepted = "DriverAccepted",
  Pickup = "Pickup",
  Delivery = "Delivery",
  CompleteOrder = "CompleteOrder"
}

const orchestrator: OrchestrationHandler = function* (context: OrchestrationContext) {
  const input = context.df.getInput<OrderWorkflowInput>();

  const stateHistory: OrderState[] = [];
  const activityResults: Record<string, unknown> = {};

  function record(state: OrderState) {
    stateHistory.push(state);
    context.df.setCustomStatus({
      workflowVersion: ORDER_WORKFLOW_VERSION,
      orderId: input.orderId,
      currentState: state,
      stateHistory,
      activityResults
    });
  }

  record(OrderState.OrderCreated);

  // Wait for external events that move the workflow forward.
  yield context.df.waitForExternalEvent("SupervisorApproved");
  record(OrderState.SupervisorApproved);

  const createTripResult = (yield context.df.callActivity("createTrip", {
    orderId: input.orderId,
    simulateFailure: input.simulateFailure
  })) as CreateTripResult;
  activityResults.createTrip = createTripResult;
  const tripId = createTripResult.output.tripId;
  record(OrderState.TripCreated);

  yield context.df.waitForExternalEvent("DriverAssigned");
  record(OrderState.DriverAssigned);

  yield context.df.waitForExternalEvent("DriverAccepted");
  record(OrderState.DriverAccepted);

  yield context.df.waitForExternalEvent("PickupCompleted");
  record(OrderState.Pickup);

  yield context.df.waitForExternalEvent("DeliveryCompleted");
  record(OrderState.Delivery);

  const completeOrderResult = (yield context.df.callActivity("completeOrder", {
    orderId: input.orderId,
    tripId
  })) as CompleteOrderResult;
  activityResults.completeOrder = completeOrderResult;
  record(OrderState.CompleteOrder);

  return {
    workflowVersion: ORDER_WORKFLOW_VERSION,
    orderId: input.orderId,
    tripId,
    stateHistory,
    activityResults
  };
};

export default orchestrator;

