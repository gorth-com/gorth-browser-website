import { createStart } from "@tanstack/react-start";
import { httpMiddleware } from "@/middlewares/http";

export const startInstance = createStart(() => ({
  requestMiddleware: [httpMiddleware],
}));
