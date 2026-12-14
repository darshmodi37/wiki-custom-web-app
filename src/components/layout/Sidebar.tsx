import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  BookOpen,
  Settings,
  ShieldCheck,
  FolderOpen,
  LogOut,
  ChevronRight,
  PanelLeft,
  Plus,
  Sparkles,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useAuth } from '@/contexts/AuthContext'
import { useShell } from '@/contexts/ShellContext'
import { cn } from '@/lib/utils'
import type { Role } from '@/types/wiki'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/wiki', icon: BookOpen, label: 'Wiki' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

function roleBadgeVariant(role: Role): 'default' | 'secondary' | 'destructive' | 'outline' {
  if (role === 'ADMIN') return 'destructive'
  if (role === 'EDITOR') return 'default'
  return 'secondary'
}

const PLACEHOLDER_FOLDERS = ['HR & Policies', 'Engineering', 'Onboarding']

export function Sidebar() {
  const { user, logout } = useAuth()
  const { setAskAiOpen } = useShell()
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem('sidebar-collapsed') === 'true',
  )

  function toggleCollapsed() {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem('sidebar-collapsed', String(next))
  }

  return (
    <TooltipProvider delayDuration={300}>
      <aside
        className={cn(
          'flex h-full flex-col bg-sidebar text-sidebar-fg transition-[width] duration-200',
          collapsed ? 'w-14' : 'w-60',
        )}
      >
        {/* ── Logo + toggle ─────────────────────────────── */}
        <div className="flex h-14 shrink-0 items-center border-b border-slate-700 px-3">
          {!collapsed && (
            <>
              <BookOpen className="h-5 w-5 shrink-0 text-blue-400" />
              <span className="ml-2 truncate text-sm font-semibold tracking-wide text-white">
                1Rivet Wiki
              </span>
            </>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={toggleCollapsed}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className={cn(
                  'rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-700/60 hover:text-white',
                  collapsed ? 'mx-auto' : 'ml-auto',
                )}
              >
                <PanelLeft className="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            </TooltipContent>
          </Tooltip>
        </div>

        {/* ── Primary nav ───────────────────────────────── */}
        <ScrollArea className="flex-1">
          <nav className="px-2 py-3">
            <ul className="space-y-0.5">
              {navItems.map(({ to, icon: Icon, label, end }) => (
                <li key={to}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <NavLink
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center rounded-md px-3 py-2 text-sm transition-colors',
                            collapsed ? 'justify-center' : 'gap-3',
                            isActive
                              ? 'bg-sidebar-active text-white'
                              : 'text-sidebar-fg hover:bg-slate-700/60 hover:text-white',
                          )
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && label}
                      </NavLink>
                    </TooltipTrigger>
                    {collapsed && <TooltipContent side="right">{label}</TooltipContent>}
                  </Tooltip>
                </li>
              ))}

              {user?.role === 'ADMIN' && (
                <li>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <NavLink
                        to="/settings/users"
                        className={({ isActive }) =>
                          cn(
                            'flex items-center rounded-md px-3 py-2 text-sm transition-colors',
                            collapsed ? 'justify-center' : 'gap-3',
                            isActive
                              ? 'bg-sidebar-active text-white'
                              : 'text-sidebar-fg hover:bg-slate-700/60 hover:text-white',
                          )
                        }
                      >
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        {!collapsed && 'Admin'}
                      </NavLink>
                    </TooltipTrigger>
                    {collapsed && <TooltipContent side="right">Admin</TooltipContent>}
                  </Tooltip>
                </li>
              )}
            </ul>

            {/* ── Folder tree ─────────────────────────── */}
            {!collapsed && (
              <div className="mt-5">
                <div className="mb-1 flex items-center justify-between px-3">
                  <span className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                    Folders
                  </span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        className="rounded p-0.5 text-slate-500 hover:text-slate-300"
                        aria-label="New folder"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right">New folder</TooltipContent>
                  </Tooltip>
                </div>
                <ul className="space-y-0.5">
                  {PLACEHOLDER_FOLDERS.map((name) => (
                    <li key={name}>
                      <button className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-sm text-slate-400 hover:bg-slate-700/60 hover:text-white">
                        <ChevronRight className="h-3 w-3 shrink-0" />
                        <FolderOpen className="h-4 w-4 shrink-0 text-amber-400/70" />
                        <span className="truncate">{name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </nav>
        </ScrollArea>

        {/* ── Footer ────────────────────────────────────── */}
        <div className="shrink-0 space-y-1 border-t border-slate-700 p-2">
          {/* Ask AI */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => setAskAiOpen(true)}
                className={cn(
                  'flex w-full items-center rounded-md px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-slate-700/60 hover:text-white',
                  collapsed ? 'justify-center' : 'gap-3',
                )}
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                {!collapsed && 'Ask AI'}
              </button>
            </TooltipTrigger>
            {collapsed && <TooltipContent side="right">Ask AI</TooltipContent>}
          </Tooltip>

          {/* User chip */}
          {user && (
            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <button
                      className={cn(
                        'flex w-full items-center rounded-md px-2 py-1.5 transition-colors hover:bg-slate-700/60',
                        collapsed ? 'justify-center' : 'gap-2',
                      )}
                    >
                      <Avatar className="h-7 w-7 shrink-0">
                        <AvatarFallback className="bg-blue-600 text-xs font-bold text-white">
                          {user.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      {!collapsed && (
                        <div className="min-w-0 flex-1 text-left">
                          <p className="truncate text-xs font-medium text-white">{user.name}</p>
                          <p className="truncate text-[10px] text-slate-400">{user.email}</p>
                        </div>
                      )}
                    </button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                {collapsed && <TooltipContent side="right">{user.name}</TooltipContent>}
              </Tooltip>

              <DropdownMenuContent side="right" align="end" sideOffset={8} className="w-56">
                <div className="px-2 py-2">
                  <p className="text-sm font-medium text-foreground">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  <Badge variant={roleBadgeVariant(user.role)} className="mt-1.5 text-[10px]">
                    {user.role}
                  </Badge>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                  <LogOut />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </aside>
    </TooltipProvider>
  )
}
