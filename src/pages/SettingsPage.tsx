import { NavLink, Outlet, Navigate } from 'react-router-dom'
import { Users, UsersRound, Paintbrush } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

const settingsTabs = [
  { to: '/settings/users', icon: Users, label: 'Users' },
  { to: '/settings/groups', icon: UsersRound, label: 'Groups' },
  { to: '/settings/branding', icon: Paintbrush, label: 'Branding' },
]

function PlaceholderPanel({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      <div className="mt-6 space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    </div>
  )
}

export function UsersSettings() {
  return (
    <PlaceholderPanel
      title="User Management"
      description="Create and manage user accounts. Set roles (Admin, Editor, Group Admin, Reader) and reset passwords for local accounts."
    />
  )
}

export function GroupsSettings() {
  return (
    <PlaceholderPanel
      title="Groups"
      description="Create named groups and manage membership. Groups are used to grant folder access in bulk."
    />
  )
}

export function BrandingSettings() {
  return (
    <PlaceholderPanel
      title="Branding"
      description="Customize the app logo, primary color, and site name shown to all users."
    />
  )
}

export default function SettingsPage() {
  const { user } = useAuth()

  if (user?.role !== 'ADMIN') {
    return <Navigate to="/" replace />
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-5 text-2xl font-bold text-slate-900">Settings</h1>
      <div className="flex gap-5">
        {/* Sub-nav */}
        <nav className="w-44 shrink-0">
          <ul className="space-y-0.5">
            {settingsTabs.map(({ to, icon: Icon, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Panel */}
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
