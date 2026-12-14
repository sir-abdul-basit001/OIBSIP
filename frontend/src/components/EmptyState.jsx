import { Link } from "react-router-dom"

export default function EmptyState({
  icon: Icon,
  title,
  text,
  actionTo,
  actionLabel,
}) {
  return (
    <div className="card mx-auto max-w-md p-8 text-center">
      {Icon && <Icon className="mx-auto mb-3 h-10 w-10 text-gray-400" />}
      <h3 className="text-lg font-semibold">{title}</h3>
      {text && <p className="mt-1 text-sm text-gray-500">{text}</p>}
      {actionTo && (
        <Link to={actionTo} className="btn mt-4">
          {actionLabel}
        </Link>
      )}
    </div>
  )
}
