export const sendWebhookAlert = async (
  webhookUrl: string | null,
  payload: {
    monitorName: string;
    url: string;
    event: "DOWN" | "RECOVERED";
    cause?: string;
  }
) => {
  if (!webhookUrl) return;

  const emoji = payload.event === "DOWN" ? "🔴" : "🟢";
  const text =
    payload.event === "DOWN"
      ? `${emoji} **PulseWatch Alert:** ${payload.monitorName} (${payload.url}) is DOWN. Cause: ${payload.cause || "Unknown"}`
      : `${emoji} **PulseWatch Recovery:** ${payload.monitorName} (${payload.url}) is back UP.`;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text, text }),
    });
  } catch (err) {
    console.error("Failed to send webhook alert:", err);
  }
};