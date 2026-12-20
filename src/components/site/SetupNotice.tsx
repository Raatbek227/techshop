export default function SetupNotice() {
  return (
    <div className="grid min-h-screen place-items-center bg-soft p-6">
      <div className="card max-w-lg p-8">
        <h1 className="text-2xl font-bold">Сайт али туташа элек</h1>
        <p className="mt-3 text-muted">
          Supabase маалыматтары табылган жок. Долбоордун түбүндө <code className="rounded bg-soft px-1.5">.env.local</code>{' '}
          файлын түзүп, <code className="rounded bg-soft px-1.5">NEXT_PUBLIC_SUPABASE_URL</code> жана{' '}
          <code className="rounded bg-soft px-1.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> маанилерин жазыңыз. Толук
          нускама — <b>README.md</b> файлында.
        </p>
      </div>
    </div>
  );
}
