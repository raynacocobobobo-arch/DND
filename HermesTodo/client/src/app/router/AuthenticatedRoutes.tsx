import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "../../auth/AuthProvider";
import { AppShell } from "../../components/AppShell";
import { LoginPage } from "../../pages/LoginPage";
import { DailyPage } from "../../pages/DailyPage";
import { CalendarPage } from "../../pages/CalendarPage";
import { TodoProjectsPage } from "../../pages/TodoProjectsPage";
import { TodoProjectDetailPage } from "../../pages/TodoProjectDetailPage";
import { ListsPage } from "../../pages/ListsPage";
import { ListDetailPage } from "../../pages/ListDetailPage";
import { ContextDetailPage } from "../../pages/ContextDetailPage";

/** Authentication gate and route table. Keep existing paths stable for bookmarks. */
export function AuthenticatedRoutes() {
  const { authenticated, loading } = useAuth();

  if (loading) {
    return <main className="loading-page" aria-live="polite">正在打开 HermesTodo…</main>;
  }

  if (!authenticated) return <LoginPage />;

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<ListsPage />} />
        <Route path="today" element={<DailyPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="inbox" element={<TodoProjectsPage />} />
        <Route path="inbox/:id" element={<TodoProjectDetailPage />} />
        <Route path="contexts" element={<Navigate to="/" replace />} />
        <Route path="lists/:id" element={<ListDetailPage />} />
        <Route path="contexts/:id" element={<ContextDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
