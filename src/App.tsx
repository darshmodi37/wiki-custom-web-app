import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { AppLayout } from '@/components/layout/AppLayout'
import AuthPage from '@/pages/AuthPage'
import Dashboard from '@/pages/Dashboard'
import WikiPage from '@/pages/WikiPage'
import SettingsPage, {
  UsersSettings,
  GroupsSettings,
  BrandingSettings,
} from '@/pages/SettingsPage'
import NotFound from '@/pages/NotFound'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: 1,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<AuthPage />} />

            {/* Protected — authenticated users */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="wiki/*" element={<WikiPage />} />

                {/* Settings — admin only (SettingsPage enforces this internally too) */}
                <Route path="settings" element={<SettingsPage />}>
                  <Route index element={<Navigate to="users" replace />} />
                  <Route path="users" element={<UsersSettings />} />
                  <Route path="groups" element={<GroupsSettings />} />
                  <Route path="branding" element={<BrandingSettings />} />
                </Route>
              </Route>
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
