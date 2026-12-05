import { useFetcherQuery } from "@/utils/fetcher";
import type { DownloadOption } from "@/modules/utils/interface";
export function useDownloads() {
  return useFetcherQuery<{ version: string | null; items: DownloadOption[] }>({
    url: "/download/catalog",
    auth: false,
    queryKey: ["download", "catalog"],
    queryOptions: { retry: false },
  });
}
