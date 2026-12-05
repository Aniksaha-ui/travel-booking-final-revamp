import { BrowserRouter } from 'react-router-dom'
import './App.css'
import { ToastProvider } from './components/common/Toaster'
import { AuthProvider } from './contexts/AuthContext'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
