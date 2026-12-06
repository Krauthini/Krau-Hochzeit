import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";

export default function BudgetPage() {
  return (
    <>
      <PageHeader title="Budget" />
      <EmptyState
        title="Noch keine Budgetposten"
        description="Trage ein Gesamtbudget und einzelne Posten ein, um den Überblick zu behalten."
      />
    </>
  );
}
