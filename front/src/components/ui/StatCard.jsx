import Card from './Card.jsx'

const tones = {
  brand: 'bg-brand-50 text-brand-700',
  warning: 'bg-amber-50 text-amber-700',
  success: 'bg-emerald-50 text-emerald-700',
}

export default function StatCard({ label, value, icon: Icon, tone = 'brand' }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      {Icon && (
        <div className={`grid size-11 place-items-center rounded-lg ${tones[tone]}`}>
          <Icon className="size-5" aria-hidden />
        </div>
      )}
      <div>
        <p className="text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </Card>
  )
}
