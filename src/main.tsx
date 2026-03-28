import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { PersonaProvider } from './context/PersonaContext';

import { env } from './config/env';

// For local testing without an actual client ID, @react-oauth/google will throw an error if this is totally empty.
// In production, user will populate .env
const clientId = env.GOOGLE_CLIENT_ID || 'dummy_client_id_for_dev_mode.apps.googleusercontent.com';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={clientId}>
      <BrowserRouter>
        <AuthProvider>
          <PersonaProvider>
            <App />
          </PersonaProvider>
        </AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  </StrictMode>
);
