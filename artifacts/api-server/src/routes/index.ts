import { Router, type IRouter } from "express";
import healthRouter from "./health";
import robbieRouter from "./robbie";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/robbie", robbieRouter);

export default router;
