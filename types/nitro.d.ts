import "nitro/h3";
declare module "nitro/h3" {
  interface H3EventContext {
    user: import("@/utils/interface").AuthUser;
    minecraftNativeSessionId: string;
  }
}
