import { BrowserBackupForm } from "@/components/form/browser-backup";
import { useState } from "react";
import { Archive } from "@gorth-com/primitive/cores/lucide";
import { Spinner } from "@gorth-com/primitive/pattern/spinner";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyMedia,
} from "@gorth-com/primitive/default/empty";
import { Link } from "@gorth-com/primitive/cores/tanstack/router";
import { normalizeFetcherError } from "@/utils/fetcher";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card";
import {
  useSnapshots,
  useSnapshotMutation,
  readBackupFile,
} from "@/queries/sync";
import { formatDateTime } from "@/utils/formatter";
export function SyncManager() {
  const query = useSnapshots();
  const mutation = useSnapshotMutation();
  const [message, setMessage] = useState("");
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create a backup</CardTitle>
        </CardHeader>
        <CardContent>
          <BrowserBackupForm
            pending={mutation.isPending}
            onSubmit={async ({ name, deviceName, file }) => {
              setMessage("");
              try {
                const data = await readBackupFile(file);
                await mutation.mutateAsync({ action: "save", data: { ...data, name, deviceName } });
                setMessage("Your backup was saved.");
                return true;
              } catch (error) {
                setMessage(normalizeFetcherError(error).message);
                return false;
              }
            }}
          />
          <p aria-live="polite" className="mt-3 text-sm">
            {message}
          </p>
        </CardContent>
      </Card>
      <p className="text-sm text-muted-foreground">
        Manual versioned backups, not live synchronization. Cookies, passwords,
        tokens, browsing history and extension data are excluded. Restoring a
        backup never happens automatically.
      </p>
      {query.isPending && (
        <div
          role="status"
          aria-label="Loading backups"
          className="flex justify-center py-8"
        >
          <Spinner variant="infinite" className="size-8" />
        </div>
      )}
      {query.isError && (
        <p role="alert">
          Unable to load backups. Check your session and database configuration.
        </p>
      )}
      {query.data?.items.length === 0 && (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Archive />
            </EmptyMedia>
            <EmptyTitle>No backups yet</EmptyTitle>
            <EmptyDescription>
              Upload your first browser export using the form above.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {query.data?.items.map((snapshot) => (
          <Card key={snapshot.id}>
            <CardHeader>
              <CardTitle className="truncate">{snapshot.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {snapshot.deviceName} · {formatDateTime(snapshot.createdAt)}
              </p>
              <p className="text-sm">
                {snapshot.tabCount} tabs · {snapshot.groupCount} groups ·{" "}
                {snapshot.workspaceCount} workspaces · {snapshot.bookmarkCount}{" "}
                bookmarks
              </p>
              <div className="flex gap-2">
                <Button
                  nativeButton={false}
                  className="h-9"
                  variant="outline"
                  render={<Link to={"/sync/file?id=" + snapshot.id} />}
                >
                  Download backup
                </Button>
                <Button
                  className="h-9"
                  variant="outline"
                  disabled={mutation.isPending}
                  onClick={async () => {
                    if (!window.confirm("Delete this backup?")) return;
                    try {
                      await mutation.mutateAsync({
                        action: "delete",
                        id: snapshot.id,
                      });
                      setMessage("Deleted.");
                    } catch {
                      setMessage("Unable to delete this backup.");
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
