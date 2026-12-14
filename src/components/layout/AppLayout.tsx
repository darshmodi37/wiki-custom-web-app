import { Outlet } from 'react-router-dom'
import { ShellProvider } from '@/contexts/ShellContext'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { SearchModal } from './SearchModal'
import { AskAiModal } from './AskAiModal'

export function AppLayout() {
  return (
    <ShellProvider>
      <div className="flex h-full overflow-hidden">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <TopBar />
          <main className="flex-1 overflow-y-auto bg-surface-muted p-6">
            <Outlet />
          </main>
        </div>
      </div>
      <SearchModal />
      <AskAiModal />
    </ShellProvider>
  )
}
