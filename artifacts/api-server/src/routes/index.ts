import { Router, type IRouter } from "express";
import healthRouter from "./health";
import robbieRouter from "./robbie";
import plansRouter from "./plans";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/robbie", robbieRouter);
router.use("/plans", plansRouter);

export default router;
