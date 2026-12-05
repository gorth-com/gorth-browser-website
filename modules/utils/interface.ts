import type { Event as HonoEvent } from "@gorth-com/principle/utils/interface";
import type { Binding } from "@/utils/interface";

export interface ExternalOriginInput {
  url: string;
  enabled: boolean;
}

export interface ExternalOrigin extends ExternalOriginInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  role?: string;
  id: string;
  name: string;
  email: string;
  username: string | null;
  image: string | null;
}

export type Event = HonoEvent<Binding["Variables"]>;

export interface AuthMeResponse {
  user: AuthUser | null;
}

export interface DownloadOption {
  id: string;
  platform: "macos" | "windows" | "linux";
  architecture: "arm64" | "x64";
  label: string;
  description: string;
  url: string | null;
}
