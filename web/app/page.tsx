import { getApiStatus } from "@/lib/api-status";

// Render on every request. Otherwise Next.js would check the API once, at build
// time, and show that result to everyone.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const status = await getApiStatus();

  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-3xl font-semibold">TaxMate</h1>
      <p className="mt-4">Digital receipt records for UK sole traders.</p>
      <p className="mt-8">API: {status}</p>
    </main>
  );
}
