import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import {
  createMonitor,
  getMonitors,
  getMonitorById,
  updateMonitor,
  deleteMonitor,
} from "../controllers/monitor.controller";

const router = Router();

router.use(authenticate); 

router.post("/", createMonitor);
router.get("/", getMonitors);
router.get("/:id", getMonitorById);
router.patch("/:id", updateMonitor);
router.delete("/:id", deleteMonitor);

export default router;