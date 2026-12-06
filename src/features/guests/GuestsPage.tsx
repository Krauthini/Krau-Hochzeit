import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";

export default function GuestsPage() {
  return (
    <>
      <PageHeader title="Gäste" />
      <EmptyState
        title="Noch keine Gäste eingetragen"
        description="Die Gästeliste erscheint hier, sobald du den ersten Gast hinzufügst."
      />
    </>
  );
}
