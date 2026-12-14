import { Link } from 'react-router-dom'
import { FileQuestion } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 text-center">
      <FileQuestion className="h-14 w-14 text-slate-300" />
      <div>
        <h1 className="text-4xl font-bold text-slate-800">404</h1>
        <p className="mt-1 text-slate-500">The page you're looking for doesn't exist.</p>
      </div>
      <Link
        to="/"
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Back to Dashboard
      </Link>
    </div>
  )
}
