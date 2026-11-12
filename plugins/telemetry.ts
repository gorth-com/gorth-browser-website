import { definePlugin } from "nitro"
import { registerVercelTelemetry } from "@gorth-io/principle/configs/vercel"
import { vercelTelemetryEnabled } from "@/utils/environment"

export default definePlugin(() => {
  registerVercelTelemetry("gorth-browser-website", vercelTelemetryEnabled)
})
