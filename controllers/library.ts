import "@tanstack/react-start/server-only";
import type { Event } from "@/modules/utils/interface";
import { libraryQuerySchema } from "@/schemas/library";
import { rawGetLibrary as getLibraryServices } from "@/services/library-store";
export async function actGetLibrary(context: Event) {
  const query = libraryQuerySchema.parse(
    Object.fromEntries(new URL(context.req.raw.url).searchParams),
  );
  const data = await getLibraryServices(context.get("user").id, query);
  return Response.json(data, {
    status: 200,
    headers: { "Cache-Control": "private, no-store" },
  });
}
