import Link from "next/link";

export default function AdminDashboard() {
  return (
    <div>
      <div className="section-title">dashboard.</div>
      <div className="card-grid" style={{ maxWidth: "40rem" }}>
        <Link className="card" href="/admin/books">
          <h3>books</h3>
          <p>add / edit / remove books, mark what you're currently reading.</p>
        </Link>
        <Link className="card" href="/admin/sketches">
          <h3>sketches</h3>
          <p>upload sketches with names, mediums, and descriptions.</p>
        </Link>
        <Link className="card" href="/admin/journal">
          <h3>journal / moments</h3>
          <p>add journal or blog entries, organized by month on the timeline.</p>
        </Link>
        <Link className="card" href="/admin/goals">
          <h3>goals</h3>
          <p>add / edit / check off goals shown on the goals page.</p>
        </Link>
        <Link className="card" href="/admin/things">
          <h3>things</h3>
          <p>edit the "things i want to change" and "things i don't have" lists.</p>
        </Link>
        <Link className="card" href="/admin/artists">
          <h3>fav artists</h3>
          <p>edit the artists shown on the home page, and reorder them.</p>
        </Link>
        <Link className="card" href="/admin/page-text">
          <h3>page text</h3>
          <p>edit the mood page's lines and artwork.</p>
        </Link>
        <Link className="card" href="/admin/locks">
          <h3>page locks</h3>
          <p>hide any page from public view without deleting its content.</p>
        </Link>
      </div>
    </div>
  );
}
