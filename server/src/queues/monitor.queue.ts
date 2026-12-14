import { Queue } from "bullmq";
import { redisConnection } from "../config/redis";

export const MONITOR_QUEUE_NAME = "monitor-checks";

export const monitorQueue = new Queue(MONITOR_QUEUE_NAME, {
  connection: redisConnection,
});

export const scheduleMonitorJob = async (
  monitorId: string,
  intervalSec: number
) => {
  await monitorQueue.upsertJobScheduler(
    `monitor:${monitorId}`,
    { every: intervalSec * 1000 },
    {
      name: "ping-url",
      data: { monitorId },
      opts: {
        removeOnComplete: 50,
        removeOnFail: 50,
      },
    }
  );
};

export const removeMonitorJob = async (monitorId: string) => {
  await monitorQueue.removeJobScheduler(`monitor:${monitorId}`);
};