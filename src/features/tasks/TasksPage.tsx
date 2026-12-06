import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";

export default function TasksPage() {
  return (
    <>
      <PageHeader title="Aufgaben" />
      <EmptyState
        title="Noch keine Aufgaben"
        description="Aufgaben erscheinen hier, sobald du sie anlegst."
      />
    </>
  );
}
