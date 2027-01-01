import { createRoot } from 'react-dom/client';
import { AuthProvider } from './contexts/AuthContext';
import { FlagOverridesProvider } from './contexts/FlagOverridesContext';
import { LanguageProvider } from './contexts/LanguageContext';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <AuthProvider>
      <FlagOverridesProvider>
        <App />
      </FlagOverridesProvider>
    </AuthProvider>
  </LanguageProvider>
);
