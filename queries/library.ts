import { useFetcherQuery } from "@/utils/fetcher";
import type { LibraryQuery, LibraryResponse } from "@/schemas/library";
export function useLibrary(query: LibraryQuery) {
  return useFetcherQuery<LibraryResponse>({
    url: "/sync/library",
    query: query,
    queryKey: ["browser-library", query],
    queryOptions: { retry: false, refetchInterval: 30000, refetchOnWindowFocus: true },
  });
}
