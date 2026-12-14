import { createContext, useContext, useState, type ReactNode } from 'react'

interface ShellContextValue {
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void
  askAiOpen: boolean
  setAskAiOpen: (open: boolean) => void
}

const ShellContext = createContext<ShellContextValue | null>(null)

export function ShellProvider({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [askAiOpen, setAskAiOpen] = useState(false)

  return (
    <ShellContext.Provider value={{ searchOpen, setSearchOpen, askAiOpen, setAskAiOpen }}>
      {children}
    </ShellContext.Provider>
  )
}

export function useShell(): ShellContextValue {
  const ctx = useContext(ShellContext)
  if (!ctx) throw new Error('useShell must be used within ShellProvider')
  return ctx
}
