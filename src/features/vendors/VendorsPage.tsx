import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";

export default function VendorsPage() {
  return (
    <>
      <PageHeader title="Locations & Dienstleister" />
      <EmptyState
        title="Noch keine Locations oder Dienstleister gespeichert"
        description="Lege Locations, Fotografen, Floristen und weitere Anbieter an, um Angebote zu vergleichen."
      />
    </>
  );
}
