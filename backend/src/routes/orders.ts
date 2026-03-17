import { Router } from "express";
import { DurableClient } from "../services/durableClient";

export function createOrdersRouter(durableClient: DurableClient): Router {
  const router = Router();

  router.post("/", async (req, res, next) => {
    try {
      const { orderId, simulateFailure } = req.body;
      const result = await durableClient.startOrder(orderId, simulateFailure);
      res.status(202).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post("/:instanceId/approve", async (req, res, next) => {
    try {
      const { instanceId } = req.params;
      const result = await durableClient.raiseEvent(instanceId, "SupervisorApproved");
      res.status(202).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post("/:instanceId/assign-driver", async (req, res, next) => {
    try {
      const { instanceId } = req.params;
      const result = await durableClient.raiseEvent(instanceId, "DriverAssigned");
      res.status(202).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post("/:instanceId/driver-accept", async (req, res, next) => {
    try {
      const { instanceId } = req.params;
      const result = await durableClient.raiseEvent(instanceId, "DriverAccepted");
      res.status(202).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post("/:instanceId/pickup", async (req, res, next) => {
    try {
      const { instanceId } = req.params;
      const result = await durableClient.raiseEvent(instanceId, "PickupCompleted");
      res.status(202).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post("/:instanceId/deliver", async (req, res, next) => {
    try {
      const { instanceId } = req.params;
      const result = await durableClient.raiseEvent(instanceId, "DeliveryCompleted");
      res.status(202).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.get("/:instanceId/status", async (req, res, next) => {
    try {
      const { instanceId } = req.params;
      const status = await durableClient.getStatus(instanceId);
      res.json(status);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

