import Link from "next/link";

export default function NotFound() {
  return (
    <main className="lost wrap">
      <h1 className="display">Nothing here.</h1>
      <p>This page doesn&apos;t exist.</p>
      <Link href="/">Back to the home page</Link>
    </main>
  );
}
