export default function Card({ className = '', children, ...props }) {
  return (
    <div className={`rounded-xl bg-white ring-1 ring-slate-200 shadow-xs ${className}`} {...props}>
      {children}
    </div>
  )
}
