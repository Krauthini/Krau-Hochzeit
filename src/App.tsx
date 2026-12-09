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
import InspirationPage from "./features/inspiration/InspirationPage";
import SettingsPage from "./features/settings/SettingsPage";
import TasksPage from "./features/tasks/TasksPage";
import VendorsPage from "./features/vendors/VendorsPage";
import CreateWeddingForm from "./features/weddings/CreateWeddingForm";
import NewWeddingPage from "./features/weddings/NewWeddingPage";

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
        <main className="flex min-h-dvh items-center justify-center p-6">
          <section className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h1 className="font-serif text-2xl">Willkommen</h1>
            <p className="mb-6 mt-2 text-sm text-stone-600">
              Lege eure Hochzeit an. Danach kannst du deinen Partner oder deine Partnerin in den
              Einstellungen hinzufügen.
            </p>
            <CreateWeddingForm />
            <button
              type="button"
              className="mt-4 text-sm text-stone-500 hover:underline"
              onClick={auth.signOut}
            >
              Abmelden
            </button>
          </section>
        </main>
      );
    case "ready":
      // The key remounts everything when another wedding is opened, so data of different
      // weddings never mixes.
      return auth.weddingId ? (
        <AppDataProvider key={auth.weddingId} weddingId={auth.weddingId}>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="tasks" element={<TasksPage />} />
                <Route path="guests" element={<GuestsPage />} />
                <Route path="vendors" element={<VendorsPage />} />
                <Route path="inspiration" element={<InspirationPage />} />
                <Route path="budget" element={<BudgetPage />} />
                <Route path="inbox" element={<InboxPage />} />
                <Route path="feedback" element={<FeedbackPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="weddings/new" element={<NewWeddingPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AppDataProvider>
      ) : null;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
