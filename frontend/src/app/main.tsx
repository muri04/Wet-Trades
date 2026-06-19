
import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter as Router } from 'react-router-dom';
import App from './App.tsx';
import '@/styles/globals.css';
import { AuthProvider } from '@/shared/hooks/useAuth';
import { QueryProvider } from '@/shared/components/providers/QueryProvider';

// Development token setup - يعمل فقط في التطوير
if (import.meta.env.DEV) {
  const DEV_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJUZXN0QWRtaW4iLCJyb2xlcyI6Iio6MSIsInVzZXJJRCI6IjEiLCJleHAiOjE3NjE4NzY0OTAsImlzcyI6Imh0dHBzOi8vbG9jYWxob3N0OjUyMTAiLCJhdWQiOiJodHRwczovL2xvY2FsaG9zdDo1MjEwIn0.5wAGPrm7Xb1pC46dFPtvzZTylW3rqf_qAUlE0zRwxew';
  
  if (!localStorage.getItem('access_token')) {
    localStorage.setItem('access_token', DEV_TOKEN);
    console.log('🔧 Dev token automatically set in localStorage');
  } else {
    console.log('✅ Access token already exists in localStorage');
  }
}

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root element not found");
}

const root = createRoot(container);
root.render(
  <QueryProvider>
    <Router>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Router>
  </QueryProvider>
);
