import { BrowserRouter, Route, Routes } from "react-router";
import AppDataProvider from "./app/AppDataProvider";
import AppLayout from "./app/AppLayout";
import BudgetPage from "./features/budget/BudgetPage";
import DashboardPage from "./features/dashboard/DashboardPage";
import GuestsPage from "./features/guests/GuestsPage";
import InboxProvider from "./features/inbox/InboxProvider";
import InboxPage from "./features/inbox/InboxPage";
import SettingsPage from "./features/settings/SettingsPage";
import TasksPage from "./features/tasks/TasksPage";
import VendorsPage from "./features/vendors/VendorsPage";

export default function App() {
  return (
    <AppDataProvider>
      <InboxProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="guests" element={<GuestsPage />} />
              <Route path="vendors" element={<VendorsPage />} />
              <Route path="budget" element={<BudgetPage />} />
              <Route path="inbox" element={<InboxPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </InboxProvider>
    </AppDataProvider>
  );
}
