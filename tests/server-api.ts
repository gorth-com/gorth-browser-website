import { api } from "@/app/server";

export function createTestApi() {
  return {
    fetch: (request: Request) => api.fetch(request),
    request: (input: string | URL | Request, init?: RequestInit) =>
      api.request(input, init),
  };
}
