import { BrowserRouter, Route, Routes } from "react-router";
import AppLayout from "./app/AppLayout";
import DashboardPage from "./features/dashboard/DashboardPage";
import TasksPage from "./features/tasks/TasksPage";
import GuestsPage from "./features/guests/GuestsPage";
import VendorsPage from "./features/vendors/VendorsPage";
import BudgetPage from "./features/budget/BudgetPage";
import InboxPage from "./features/inbox/InboxPage";
import SettingsPage from "./features/settings/SettingsPage";

export default function App() {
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
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
