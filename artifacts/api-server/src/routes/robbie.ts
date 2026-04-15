import { Router } from "express";
import type { Request, Response } from "express";
import { GetOperatorStateParams } from "@workspace/api-zod";
import { buildOperatorState } from "../lib/robbie-read-model";

const router = Router();

router.get("/operator-state/:planId", async (req: Request, res: Response): Promise<void> => {
  const parsed = GetOperatorStateParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "INVALID_PARAMS", message: "Invalid planId" } });
    return;
  }

  const { planId } = parsed.data;

  const state = await buildOperatorState(planId);

  if (!state) {
    req.log.info({ planId }, "Operator state requested for unknown planId");
    res.status(404).json({ error: { code: "NOT_FOUND", message: `Plan '${planId}' not found` } });
    return;
  }

  req.log.info({ planId, chain_integrity_status: state.chain_integrity_status }, "Operator state served");
  res.json(state);
});

export default router;
