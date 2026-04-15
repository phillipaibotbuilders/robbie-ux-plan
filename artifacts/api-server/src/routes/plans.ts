import { Router } from "express";
import type { Request, Response } from "express";
import { GetPlanParams, SubmitPlanActionParams, SubmitPlanActionBody } from "@workspace/api-zod";
import { buildPlanState } from "../lib/robbie-plan-view";

const router = Router();

router.get("/:planId", async (req: Request, res: Response): Promise<void> => {
  const parsed = GetPlanParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "INVALID_PARAMS", message: "Invalid planId" } });
    return;
  }

  const { planId } = parsed.data;
  const state = await buildPlanState(planId);

  if (!state) {
    req.log.info({ planId }, "Plan state requested for unknown planId");
    res.status(404).json({ error: { code: "NOT_FOUND", message: `Plan '${planId}' not found` } });
    return;
  }

  req.log.info({ planId, status: state.status }, "Plan state served");
  res.json(state);
});

router.post("/:planId/actions", async (req: Request, res: Response): Promise<void> => {
  const paramParsed = SubmitPlanActionParams.safeParse(req.params);
  if (!paramParsed.success) {
    res.status(400).json({ error: { code: "INVALID_PARAMS", message: "Invalid planId" } });
    return;
  }

  const bodyParsed = SubmitPlanActionBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: { code: "INVALID_BODY", message: "action_type is required" } });
    return;
  }

  const { planId } = paramParsed.data;
  const { action_type, note } = bodyParsed.data;

  const state = await buildPlanState(planId);

  if (!state) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: `Plan '${planId}' not found` } });
    return;
  }

  req.log.info({ planId, action_type, note: note ?? null }, "Action intent received from surface");

  res.json(state);
});

export default router;
