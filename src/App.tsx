import type { ReactNode } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import AppDataProvider from "./app/AppDataProvider";
import AppLayout from "./app/AppLayout";
import AuthProvider from "./features/auth/AuthProvider";
import { useAuth } from "./features/auth/authContext";
import LoginPage from "./features/auth/LoginPage";
import BudgetPage from "./features/budget/BudgetPage";
import DashboardPage from "./features/dashboard/DashboardPage";
import FeedbackPage from "./features/feedback/FeedbackPage";
import GuestsPage from "./features/guests/GuestsPage";
import InboxPage from "./features/inbox/InboxPage";
import InboxProvider from "./features/inbox/InboxProvider";
import SettingsPage from "./features/settings/SettingsPage";
import TasksPage from "./features/tasks/TasksPage";
import VendorsPage from "./features/vendors/VendorsPage";

function Message({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="max-w-sm text-center">
        <p className="text-stone-600">{children}</p>
        {action && <div className="mt-6">{action}</div>}
      </div>
    </main>
  );
}

function AppRoutes() {
  const auth = useAuth();

  switch (auth.status) {
    case "loading":
      return <Message>Wird geladen …</Message>;
    case "not_configured":
      return (
        <Message>
          Die Verbindung zur Datenbank fehlt. Bitte trage die Werte in der Datei .env.local ein und
          starte die App neu.
        </Message>
      );
    case "error":
      return <Message>Die Hochzeit konnte gerade nicht geladen werden. Bitte versuche es später erneut.</Message>;
    case "signed_out":
      return <LoginPage />;
    case "no_wedding":
      return (
        <Message
          action={
            <button type="button" className="text-sm text-accent hover:underline" onClick={auth.signOut}>
              Abmelden
            </button>
          }
        >
          Dein Konto ist noch keiner Hochzeit zugeordnet.
        </Message>
      );
    case "ready":
      return (
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="guests" element={<GuestsPage />} />
              <Route path="vendors" element={<VendorsPage />} />
              <Route path="budget" element={<BudgetPage />} />
              <Route path="inbox" element={<InboxPage />} />
              <Route path="feedback" element={<FeedbackPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      );
  }
}

export default function App() {
  return (
    <AuthProvider>
      <AppDataProvider>
        <InboxProvider>
          <AppRoutes />
        </InboxProvider>
      </AppDataProvider>
    </AuthProvider>
  );
}
