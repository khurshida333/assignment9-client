// client/src/app/loading.tsx
export default function GlobalLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
        <span>Loading...</span>
      </div>
    </div>
  );
}