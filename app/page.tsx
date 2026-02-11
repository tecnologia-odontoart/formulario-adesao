export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          PDF/Image Extractor
        </h1>
        <p className="mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
          Faça upload de PDFs ou imagens e extraia texto de forma simples.
        </p>
        <a
          href="/upload"
          className="mt-8 inline-flex items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          Upload
        </a>
      </main>
    </div>
  );
}
