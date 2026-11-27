const STYLE = {
  Pending: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  Diproses: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  Selesai: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  Berencana: 'bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300',
  'Sedang Berjalan': 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
}

export default function StatusBadge({ status, className = '' }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${
        STYLE[status] ?? STYLE.Berencana
      } ${className}`}
    >
      {status}
    </span>
  )
}
