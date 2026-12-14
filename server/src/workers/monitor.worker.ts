import { Worker, Job } from "bullmq";
import { redisConnection } from "../config/redis";
import { prisma } from "../config/prisma";
import { MONITOR_QUEUE_NAME } from "../queues/monitor.queue";
import { sendWebhookAlert } from "../services/alert.service";

const FAILURE_THRESHOLD = 2; 

export const startMonitorWorker = () => {
  const worker = new Worker(
    MONITOR_QUEUE_NAME,
    async (job: Job<{ monitorId: string }>) => {
      const { monitorId } = job.data;

      const monitor = await prisma.monitor.findUnique({
        where: { id: monitorId },
      });
      if (!monitor || monitor.status === "PAUSED") return;

      const start = Date.now();
      let statusCode: number | null = null;
      let isSuccess = false;
      let errorMessage: string | null = null;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), monitor.timeoutMs);

      try {
        const res = await fetch(monitor.url, {
          method: monitor.method,
          signal: controller.signal,
        });
        statusCode = res.status;
        isSuccess = res.status === monitor.expectedStatus;
        if (!isSuccess) {
          errorMessage = `Expected HTTP ${monitor.expectedStatus}, got ${res.status}`;
        }
      } catch (err: unknown) {
        errorMessage =
          err instanceof Error && err.name === "AbortError"
            ? `Request timed out after ${monitor.timeoutMs}ms`
            : err instanceof Error
              ? err.message
              : "Network error";
      } finally {
        clearTimeout(timer);
      }

      const latencyMs = Date.now() - start;

      await prisma.checkLog.create({
        data: {
          monitorId: monitor.id,
          statusCode,
          latencyMs,
          isSuccess,
          errorMessage,
        },
      });

      if (isSuccess) {
        const wasDown = monitor.status === "DOWN";

        await prisma.monitor.update({
          where: { id: monitor.id },
          data: {
            status: "UP",
            consecutiveFailures: 0,
            lastCheckedAt: new Date(),
          },
        });

        if (wasDown) {
          await prisma.incident.updateMany({
            where: { monitorId: monitor.id, status: "OPEN" },
            data: { status: "RESOLVED", resolvedAt: new Date() },
          });
          await sendWebhookAlert(monitor.webhookUrl, {
            monitorName: monitor.name,
            url: monitor.url,
            event: "RECOVERED",
          });
        }
      } else {
        const failures = monitor.consecutiveFailures + 1;
        const shouldMarkDown = failures >= FAILURE_THRESHOLD;

        await prisma.monitor.update({
          where: { id: monitor.id },
          data: {
            status: shouldMarkDown ? "DOWN" : monitor.status,
            consecutiveFailures: failures,
            lastCheckedAt: new Date(),
          },
        });

        if (shouldMarkDown && monitor.status !== "DOWN") {
          await prisma.incident.create({
            data: {
              monitorId: monitor.id,
              status: "OPEN",
              cause: errorMessage || "Health check failed",
            },
          });
          await sendWebhookAlert(monitor.webhookUrl, {
            monitorName: monitor.name,
            url: monitor.url,
            event: "DOWN",
            cause: errorMessage || undefined,
          });
        }
      }
    },
    { connection: redisConnection, concurrency: 5 }
  );

  worker.on("failed", (job, err) => {
    console.error(`Job ${job?.id} failed:`, err.message);
  });

  console.log("PulseWatch background worker started");
  return worker;
};