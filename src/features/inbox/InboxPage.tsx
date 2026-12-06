import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";

export default function InboxPage() {
  return (
    <>
      <PageHeader title="Eingang" />
      <EmptyState
        title="Keine offenen Einträge"
        description="Schnell erfasste Ideen, Links und Notizen landen hier, bis du sie einordnest."
      />
    </>
  );
}
