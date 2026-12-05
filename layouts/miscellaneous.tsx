import { Link } from "@gorth-com/primitive/cores/tanstack/router";
import { Button } from "@gorth-com/primitive/custom/button";
import { CircleAlert, CircleX, Lock } from "@gorth-com/primitive/cores/lucide";

export default function MiscellaneousLayout({
  name,
  title,
  description,
}: {
  name: 401 | 404 | 500;
  title: string;
  description: [string, string];
}) {
  const Icon = { 401: Lock, 404: CircleAlert, 500: CircleX }[name];
  return (
    <main
      className="fixed inset-0 z-50 grid place-items-center overflow-auto bg-background"
      role="alert"
    >
      <div className="flex flex-col items-center justify-center gap-2 p-6 text-center">
        <h1 className="text-9xl font-bold leading-tight">{name}</h1>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="font-medium">{title}</span>
          <Icon className={name === 401 ? "size-4 text-professional-danger" : "size-4"} aria-hidden="true" />
        </div>
        <p className="max-w-prose wrap-anywhere text-muted-foreground">
          {description[0]}
          {description[1] && <><br />{description[1]}</>}
        </p>
        <div className="mt-6 flex gap-4">
          <Button variant="outline" onClick={() => window.history.back()}>
            Go Back
          </Button>
          <Button nativeButton={false} render={<Link to="/" />}>
            Back to Home
          </Button>
        </div>
      </div>
    </main>
  );
}
