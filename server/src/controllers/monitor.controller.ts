import { Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth.middleware";
import { scheduleMonitorJob, removeMonitorJob } from "../queues/monitor.queue";

const createMonitorSchema = z.object({
  name: z.string().min(1).max(80),
  url: z.string().url("Must be a valid http/https URL"),
  method: z.enum(["GET", "POST", "HEAD"]).default("GET"),
  intervalSec: z.number().int().min(30).max(3600).default(60),
  timeoutMs: z.number().int().min(1000).max(30000).default(5000),
  expectedStatus: z.number().int().min(100).max(599).default(200),
  webhookUrl: z.string().url().optional().or(z.literal("")),
});

const updateMonitorSchema = createMonitorSchema.partial().extend({
  status: z.enum(["PENDING", "PAUSED"]).optional(),
});

export const createMonitor = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = createMonitorSchema.parse(req.body);
    const monitor = await prisma.monitor.create({
      data: {
        ...data,
        webhookUrl: data.webhookUrl || null,
        userId: req.userId!,
      },
    });
    await scheduleMonitorJob(monitor.id, monitor.intervalSec);
    res.status(201).json({ monitor });
  } catch (err) {
    next(err);
  }
};

export const getMonitors = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const monitors = await prisma.monitor.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json({ monitors });
  } catch (err) {
    next(err);
  }
};


export const getMonitorById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;

    const monitor = await prisma.monitor.findFirst({
      where: { id, userId: req.userId },
      include: {
        checkLogs: { orderBy: { checkedAt: "desc" }, take: 50 },
        incidents: { orderBy: { startedAt: "desc" }, take: 20 },
      },
    });

    if (!monitor) {
      res.status(404).json({ error: "Monitor not found" });
      return;
    }
    res.json({ monitor });
  } catch (err) {
    next(err);
  }
};

export const updateMonitor = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const data = updateMonitorSchema.parse(req.body);

    const existing = await prisma.monitor.findFirst({
      where: { id, userId: req.userId },
    });
    if (!existing) {
      res.status(404).json({ error: "Monitor not found" });
      return;
    }

    const monitor = await prisma.monitor.update({
      where: { id: existing.id },
      data: {
        ...data,
        webhookUrl: data.webhookUrl === "" ? null : data.webhookUrl,
      },
    });
    res.json({ monitor });
  } catch (err) {
    next(err);
  }
};

export const deleteMonitor = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;

    const existing = await prisma.monitor.findFirst({
      where: { id, userId: req.userId },
    });
    if (!existing) {
      res.status(404).json({ error: "Monitor not found" });
      return;
    }

    await prisma.monitor.delete({ where: { id: existing.id } });
    await removeMonitorJob(existing.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};