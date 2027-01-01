import { createRoot } from 'react-dom/client';
import { AuthProvider } from './contexts/AuthContext';
import { FlagOverridesProvider } from './contexts/FlagOverridesContext';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <FlagOverridesProvider>
      <App />
    </FlagOverridesProvider>
  </AuthProvider>
);
