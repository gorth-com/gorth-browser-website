import { Link } from "@gorth-com/primitive/cores/tanstack/router";
import { Button } from "@gorth-com/primitive/custom/button";
import { CircleX } from "@gorth-com/primitive/cores/lucide";

export default function InternalServerErrorPage() {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-background"
      role="alert"
    >
      <div className="flex flex-col items-center justify-center gap-2 p-6 text-center">
        <h1 className="text-9xl font-bold leading-tight">500</h1>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="font-medium">Oops! Something went wrong :)</span>
          <CircleX className="size-4" aria-hidden="true" />
        </div>
        <p className="text-muted-foreground">
          We apologize for the inconvenience.
          <br />
          Please try again later.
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
    </div>
  );
}
