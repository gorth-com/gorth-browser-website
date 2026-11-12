// Unit driver for real TanStack route definitions/middleware. Production SSR is
// also exercised by the Vite dev and built Node/Vercel integration tests.
import type { AnyRequestMiddleware } from "@tanstack/react-start";
import { httpMiddleware } from "@/middlewares/http";
import type { ServerRequest } from "@/types/http";

interface Result {
  request: Request;
  pathname: string;
  context: Record<string, unknown>;
  response: Response;
}
interface Options {
  request: Request;
  pathname: string;
  context: Record<string, unknown>;
  handlerType: "router";
  next: (options?: { context?: Record<string, unknown> }) => Promise<Result>;
}
interface Handler {
  middleware?: AnyRequestMiddleware[];
  handler?: (input: ServerRequest) => Response | Promise<Response>;
}
interface TestRoute {
  options: {
    server?: {
      middleware?: AnyRequestMiddleware[];
      handlers?:
        | Record<string, Handler | Handler["handler"]>
        | ((options: {
            createHandlers: (
              handlers: Record<string, Handler | Handler["handler"]>,
            ) => Record<string, Handler | Handler["handler"]>;
          }) => Record<string, Handler | Handler["handler"]>);
    };
  };
}
const definitions = import.meta.glob<TestRoute>("../routes/**/*.ts", {
  eager: true,
  import: "Route",
});

async function middlewareChain(
  middlewares: AnyRequestMiddleware[],
  request: Request,
  context: Record<string, unknown>,
  terminal: (context: Record<string, unknown>) => Promise<Response>,
): Promise<Result> {
  const [middleware, ...rest] = middlewares;
  const pathname = new URL(request.url).pathname;
  if (!middleware)
    return { request, pathname, context, response: await terminal(context) };
  const next = ({
    context: values = {},
  }: { context?: Record<string, unknown> } = {}) =>
    middlewareChain(rest, request, { ...context, ...values }, terminal);
  const server = middleware.options.server as unknown as (
    options: Options,
  ) => Promise<Result | Response>;
  const result = await server({
    request,
    pathname,
    context,
    handlerType: "router",
    next,
  });
  return result instanceof Response
    ? { request, pathname, context, response: result }
    : result;
}

export function createTestApi() {
  async function fetch(request: Request) {
    const pathname = new URL(request.url).pathname.replace(/\/$/, "") || "/";
    const matches: Array<{
      route: TestRoute;
      params: Record<string, string>;
      score: number;
    }> = [];
    for (const [filename, route] of Object.entries(definitions)) {
      const path = filename
        .replace(/^\.\.\/routes\//, "")
        .replace(/\.ts$/, "")
        .replaceAll("[.]", "\u0000")
        .replaceAll(".", "/")
        .replaceAll("\u0000", ".")
        .replace(/(?:^|\/)index$/, "")
        .split("/")
        .filter(Boolean)
        .map((segment) => segment.replace(/_$/, ""));
      const parts = pathname.split("/").filter(Boolean),
        params: Record<string, string> = {};
      let i = 0,
        score = 0,
        matched = true;
      for (const part of path) {
        if (part === "$") {
          score -= 1; // Exact index routes outrank catch-all routes.
          params._splat = parts.slice(i).join("/");
          i = parts.length;
          break;
        }
        if (i >= parts.length) {
          matched = false;
          break;
        }
        if (part.startsWith("$")) {
          params[part.slice(1)] = decodeURIComponent(parts[i]);
          score += 1;
        } else if (part === parts[i]) score += 10;
        else {
          matched = false;
          break;
        }
        i++;
      }
      if (matched && i === parts.length) matches.push({ route, params, score });
    }
    const matched = matches.sort((a, b) => b.score - a.score)[0];
    return (
      await middlewareChain([httpMiddleware], request, {}, async (context) => {
        const server = matched?.route.options.server;
        const handlers =
          typeof server?.handlers === "function"
            ? server.handlers({ createHandlers: (values) => values })
            : server?.handlers;
        const definition = handlers?.[request.method] ?? handlers?.ANY;
        const entry =
          typeof definition === "function"
            ? { handler: definition }
            : definition;
        if (!entry?.handler)
          return Response.json({ error: "Not Found" }, { status: 404 });
        return (
          await middlewareChain(
            [...(server?.middleware ?? []), ...(entry.middleware ?? [])],
            request,
            context,
            async (values) =>
              entry.handler!({
                request,
                params: matched?.params ?? {},
                context: values as ServerRequest["context"],
              }),
          )
        ).response;
      })
    ).response;
  }
  return {
    fetch,
    request: (input: string | URL | Request, init?: RequestInit) =>
      fetch(
        input instanceof Request && !init ? input : new Request(input, init),
      ),
  };
}
