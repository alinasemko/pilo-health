import { Router, type IRouter } from "express";
import healthRouter from "./health";
import hairAnalysisRouter from "./hair-analysis";
import uploadRouter from "./upload";
import authRouter from "./auth";
import checkoutRouter from "./checkout";
import accountRouter from "./account";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/hair-analysis", hairAnalysisRouter);
router.use("/upload", uploadRouter);
router.use("/auth", authRouter);
router.use("/checkout", checkoutRouter);
router.use("/account", accountRouter);

export default router;
