import { useState, type PropsWithChildren } from "react";
import {
  QueryClient,
  QueryClientProvider,
} from "@gorth-io/primitive/cores/tanstack/query";
import { ThemeProvider } from "@gorth-io/primitive/providers/theme";
import { FontProvider } from "@gorth-io/primitive/providers/font";
import { DirectionProvider } from "@gorth-io/primitive/providers/direction";
import { LayoutProvider } from "@gorth-io/primitive/providers/layout";
import { TooltipProvider } from "@gorth-io/primitive/default/tooltip";
import { Toaster } from "@gorth-io/primitive/custom/toast";
import {
  ProgressProvider,
  Progress,
  Bar,
} from "@gorth-io/primitive/cores/progress/react";

// Compose Primitive's providers using the framework-independent progress API.
export function ApplicationProvider({ children }: PropsWithChildren) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false } },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" disableTransitionOnChange>
        <FontProvider>
          <DirectionProvider>
            <LayoutProvider>
              <ProgressProvider
                height="2px"
                options={{ showSpinner: false, template: null }}
                shallowRouting
              >
                <Progress>
                  <Bar className="bg-primary!" />
                </Progress>
                <Toaster>
                  <TooltipProvider>{children}</TooltipProvider>
                </Toaster>
              </ProgressProvider>
            </LayoutProvider>
          </DirectionProvider>
        </FontProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
