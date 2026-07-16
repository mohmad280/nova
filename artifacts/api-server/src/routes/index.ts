import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import eventsRouter from "./events";
import registrationsRouter from "./registrations";
import attendanceRouter from "./attendance";
import feedbackRouter from "./feedback";
import notificationsRouter from "./notifications";
import analyticsRouter from "./analytics";
import aiRouter from "./ai";
import usersRouter from "./users";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(eventsRouter);
router.use(registrationsRouter);
router.use(attendanceRouter);
router.use(feedbackRouter);
router.use(notificationsRouter);
router.use(analyticsRouter);
router.use(aiRouter);
router.use(usersRouter);

export default router;
