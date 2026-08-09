import LockedPage from "@/components/LockedPage";

const LABELS: Record<string, string> = {
  mood: "mood.",
  things: "things.",
  moments: "moments.",
  sketchbook: "sketchbook.",
  books: "books i've read.",
  goals: "goals."
};

export default function LockedRoute({ searchParams }: { searchParams: { page?: string } }) {
  const label = (searchParams.page && LABELS[searchParams.page]) || "this page.";
  return <LockedPage label={label} />;
}
