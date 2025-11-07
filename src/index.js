import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1F2833',
            color: '#C5C6C7',
            border: '1px solid #45A29E',
          },
          success: {
            iconTheme: {
              primary: '#66FCF1',
              secondary: '#0B0C10',
            },
          },
          error: {
            iconTheme: {
              primary: '#ff6b6b',
              secondary: '#0B0C10',
            },
          },
        }}
      />
    </QueryClientProvider>
  </React.StrictMode>
);
