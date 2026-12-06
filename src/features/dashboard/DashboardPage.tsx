import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Übersicht" />
      <EmptyState
        title="Noch keine Hochzeit eingerichtet"
        description="Hier siehst du bald den Countdown, die nächsten Aufgaben sowie den Stand von Gästen und Budget."
      />
    </>
  );
}
