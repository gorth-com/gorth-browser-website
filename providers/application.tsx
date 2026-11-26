import {
  createContext,
  useContext,
  useState,
  type PropsWithChildren,
} from "react";
import {
  QueryClient,
  QueryClientProvider,
} from "@gorth-com/primitive/cores/tanstack/query";
import { ThemeProvider } from "@gorth-com/primitive/providers/theme";
import { FontProvider } from "@gorth-com/primitive/providers/font";
import { DirectionProvider } from "@gorth-com/primitive/providers/direction";
import { LayoutProvider } from "@gorth-com/primitive/providers/layout";
import { TooltipProvider } from "@gorth-com/primitive/default/tooltip";
import { Toaster } from "@gorth-com/primitive/custom/toast";
import {
  ProgressProvider,
  Progress,
  Bar,
} from "@gorth-com/primitive/cores/progress/react";

import { readAppearance, type Appearance } from "@/utils/appearance";
const AppearanceContext = createContext<Appearance>(
  readAppearance(() => undefined),
);
export function useAppearance() {
  return useContext(AppearanceContext);
}
// Compose Primitive's providers using the framework-independent progress API.
export function ApplicationProvider({
  children,
  appearance,
}: PropsWithChildren<{ appearance: Appearance }>) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false } },
      }),
  );
  return (
    <AppearanceContext.Provider value={appearance}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          defaultTheme={appearance.theme}
          disableTransitionOnChange
        >
          <FontProvider>
            <DirectionProvider initialDirection={appearance.direction}>
              <LayoutProvider
                initialVariant={appearance.variant}
                initialCollapsible={appearance.collapsible}
                initialWidth={appearance.width}
                initialNavbarBehavior={appearance.navbarBehavior}
              >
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
    </AppearanceContext.Provider>
  );
}
