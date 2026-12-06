import { useNavigate } from "react-router";
import PageHeader from "../../components/PageHeader";
import CreateWeddingForm from "./CreateWeddingForm";

// Reached from the wedding switcher (admins). Opening the new wedding remounts the app,
// so we go back to the dashboard first.
export default function NewWeddingPage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="Neue Hochzeit" />
      <section className="max-w-md rounded-2xl border border-stone-200 bg-white p-6">
        <CreateWeddingForm onCreated={() => navigate("/")} />
      </section>
    </>
  );
}
