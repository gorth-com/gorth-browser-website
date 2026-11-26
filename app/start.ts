import { createStart, createCsrfMiddleware } from "@tanstack/react-start";
import { httpMiddleware } from "@/middlewares/http";

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware, httpMiddleware],
}));
