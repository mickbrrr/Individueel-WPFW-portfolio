import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/style.css'
import './styles/whoami.css'
import './styles/project.css'
import './styles/blog.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router'
import { AuthProvider } from "./auth/AuthContext.jsx";
import "./styles/auth.css";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
