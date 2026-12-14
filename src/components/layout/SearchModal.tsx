import { useState } from 'react'
import { Search, FileText, Clock } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useShell } from '@/contexts/ShellContext'

const RECENT_SEARCHES = [
  { label: 'Getting Started Guide', icon: FileText },
  { label: 'HR Policy Handbook', icon: FileText },
  { label: 'Engineering Runbooks', icon: FileText },
]

export function SearchModal() {
  const { searchOpen, setSearchOpen } = useShell()
  const [query, setQuery] = useState('')

  function handleClose(open: boolean) {
    if (!open) {
      setQuery('')
    }
    setSearchOpen(open)
  }

  return (
    <Dialog open={searchOpen} onOpenChange={handleClose}>
      <DialogContent
        className="gap-0 p-0 sm:max-w-xl"
        hideClose
        aria-describedby={undefined}
      >
        <DialogTitle className="sr-only">Search</DialogTitle>

        {/* Search input */}
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, folders, tags…"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          )}
          <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
            Esc
          </kbd>
        </div>

        {/* Body */}
        <div className="max-h-80 overflow-y-auto py-2">
          {query.length === 0 ? (
            <>
              <p className="px-4 pb-1 pt-2 text-xs font-medium text-muted-foreground">
                Recent searches
              </p>
              {RECENT_SEARCHES.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-foreground hover:bg-accent"
                >
                  <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
              <Search className="h-8 w-8 opacity-30" />
              <p>Search results will appear here</p>
              <p className="text-xs">Type to search pages, folders, and tags</p>
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div className="flex items-center gap-4 border-t border-border px-4 py-2">
          <span className="text-xs text-muted-foreground">
            <kbd className="mr-1 rounded border border-border px-1 py-0.5 text-[10px]">↑↓</kbd>
            navigate
          </span>
          <span className="text-xs text-muted-foreground">
            <kbd className="mr-1 rounded border border-border px-1 py-0.5 text-[10px]">↵</kbd>
            open
          </span>
          <span className="text-xs text-muted-foreground">
            <kbd className="mr-1 rounded border border-border px-1 py-0.5 text-[10px]">Esc</kbd>
            close
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
