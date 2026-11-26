import "@tanstack/react-start/server-only";
import type { ServerRequest } from "@/types/http";
import { libraryQuerySchema } from "@/schemas/library";
import { rawGetLibrary as getLibraryServices } from "@/services/library-store";
export async function actGetLibrary(event: ServerRequest) {
  const query = libraryQuerySchema.parse(
    Object.fromEntries(new URL(event.request.url).searchParams),
  );
  const data = await getLibraryServices(event.context!.user!.id, query);
  return Response.json(data, {
    status: 200,
    headers: { "Cache-Control": "private, no-store" },
  });
}
