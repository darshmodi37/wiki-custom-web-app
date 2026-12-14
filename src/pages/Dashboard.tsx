import {
  FileText,
  Megaphone,
  Tag,
  Bookmark,
  Link2,
  TrendingUp,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

interface WidgetProps {
  icon: React.ComponentType<{ className?: string }>
  title: string
  children: React.ReactNode
}

function Widget({ icon: Icon, title, children }: WidgetProps) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
        <Icon className="h-4 w-4 text-blue-500" />
        <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
      </div>
      <div className="flex-1 p-4">{children}</div>
    </div>
  )
}

function PlaceholderList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item}
          className="cursor-pointer truncate rounded-md px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600"
        >
          {item}
        </li>
      ))}
    </ul>
  )
}

export default function Dashboard() {
  const { user } = useAuth()

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {user?.name.split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Here's what's happening in your knowledge base.
        </p>
      </div>

      {/* Announcement banner placeholder */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
        <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
        <div>
          <p className="text-sm font-medium text-blue-800">Announcements area</p>
          <p className="mt-0.5 text-xs text-blue-600">
            Admin-posted notices will appear here. No active announcements.
          </p>
        </div>
      </div>

      {/* Widget grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Widget icon={FileText} title="Recent Pages">
          <PlaceholderList
            items={[
              'Getting Started Guide',
              'HR Policy Handbook',
              'Engineering Runbooks',
              'Compensation Bands 2026',
              'Onboarding Checklist',
            ]}
          />
        </Widget>

        <Widget icon={Bookmark} title="My Bookmarks">
          <PlaceholderList
            items={['Engineering Runbooks', 'HR Policy Handbook', 'API Documentation']}
          />
        </Widget>

        <Widget icon={Tag} title="Popular Tags">
          <div className="flex flex-wrap gap-2">
            {['hr', 'engineering', 'onboarding', 'policy', 'runbook', 'api', 'finance'].map(
              (tag) => (
                <span
                  key={tag}
                  className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                >
                  #{tag}
                </span>
              ),
            )}
          </div>
        </Widget>

        <Widget icon={TrendingUp} title="Most Viewed">
          <PlaceholderList
            items={[
              'Onboarding Checklist',
              'HR Policy Handbook',
              'Getting Started Guide',
              'Engineering Standards',
            ]}
          />
        </Widget>

        <Widget icon={Link2} title="Quick Links">
          <PlaceholderList
            items={['HR Portal', 'Engineering Confluence', 'Slack Workspace', 'GitHub Org']}
          />
        </Widget>

        <Widget icon={FileText} title="Recently Updated">
          <PlaceholderList
            items={[
              'Benefits Guide',
              'API Documentation',
              'Team Handbook',
              'Expense Policy',
            ]}
          />
        </Widget>
      </div>
    </div>
  )
}
