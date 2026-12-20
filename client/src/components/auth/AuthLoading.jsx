function AuthLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white shadow-lg shadow-blue-900/20">C</div>
        <div>
          <p className="font-semibold text-slate-900">Restoring your session</p>
          <p className="mt-1 text-sm text-slate-500">Checking your CloudOps access…</p>
        </div>
        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-200"><div className="h-full w-1/2 animate-pulse rounded-full bg-blue-600" /></div>
      </div>
    </main>
  )
}

export default AuthLoading
