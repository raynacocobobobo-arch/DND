import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { queryClient } from "../../api/queryClient";

/**
 * Application-wide providers that do not depend on the current route.
 * Keep this layer small: feature-specific providers belong inside their feature.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
