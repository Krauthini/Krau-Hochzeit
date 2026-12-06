import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Einstellungen" />
      <EmptyState
        title="Noch nichts einzustellen"
        description="Hier werden später die Angaben zur Hochzeit und dein Profil bearbeitet."
      />
    </>
  );
}
