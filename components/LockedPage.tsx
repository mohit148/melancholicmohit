export default function LockedPage({ label }: { label: string }) {
  return (
    <div className="locked-wrap">
      <div className="mark">{label}</div>
      <p>this page isn&rsquo;t available right now.</p>
      <a href="/" className="link-arrow">
        &#8592; back home
      </a>
    </div>
  );
}
