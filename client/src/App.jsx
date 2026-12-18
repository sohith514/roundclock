import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useTheme } from './hooks/useTheme.js'
import DashboardPage from './pages/DashboardPage.jsx'

function App() {
  const { theme, toggleTheme } = useTheme()
  const dashboardPage = (
    <DashboardPage theme={theme} toggleTheme={toggleTheme} />
  )

  return (
    <BrowserRouter>
      <Routes>
        <Route element={dashboardPage} path="/" />
        <Route element={dashboardPage} path="/assessments" />
        <Route element={dashboardPage} path="/upcoming" />
        <Route element={dashboardPage} path="/due-soon" />
        <Route element={dashboardPage} path="/overdue" />
        <Route element={dashboardPage} path="/submitted" />
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 500,
            ...(theme === 'dark'
              ? {
                  background: '#1E293B',
                  border: '1px solid #334155',
                  color: '#F8FAFC',
                }
              : {}),
          },
        }}
      />
    </BrowserRouter>
  )
}

export default App
