import type { AuthUser } from "@/utils/interface";

export interface ServerContext {
  user?: AuthUser;
  minecraftNativeSessionId?: string;
}
export interface ServerRequest {
  request: Request;
  context?: ServerContext;
  params: Record<string, string | undefined>;
}
