import Link from "next/link";

const HomePage = () => {
  return (
    <main className="home-page">
      <h1>Yet Another Webhook Repeater</h1>
      <p>
        Webhook capture, routing, and replay with organization-aware access
        control.
      </p>
      <div className="home-page-links">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/sign-in">Continue with GitHub</Link>
        <Link href="/cli/device">Approve CLI login</Link>
      </div>
    </main>
  );
};

export default HomePage;
