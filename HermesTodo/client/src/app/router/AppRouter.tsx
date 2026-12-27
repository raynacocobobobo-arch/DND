import { BrowserRouter, HashRouter } from "react-router-dom";

import { AuthProvider } from "../../auth/AuthProvider";
import { AuthenticatedRoutes } from "./AuthenticatedRoutes";

/** Select the router once at the application boundary. */
export function AppRouter() {
  const Router = import.meta.env.VITE_STATIC_PREVIEW === "true" ? HashRouter : BrowserRouter;

  return (
    <Router>
      <AuthProvider>
        <AuthenticatedRoutes />
      </AuthProvider>
    </Router>
  );
}
