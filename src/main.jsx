// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'   // nếu có
import { PrivyProvider } from '@privy-io/react-auth';
import { sepolia } from "viem/chains";
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    
    <PrivyProvider
      appId={import.meta.env.VITE_PRIVY_ID}
      config={{
        
        appearance: {
          theme: 'light',
          accentColor: '#2563eb', 
          logo: '/images/logo.png',
        },
        
        loginMethods: ['email', 'wallet'],
        
       embeddedWallets: {
          createOnLogin: 'users-without-wallets', 
          noPromptOnSignature: true 
        },
        defaultChain: sepolia,
        supportedChains: [sepolia]
      }}
    >
      <App />
    </PrivyProvider>
  </React.StrictMode>
);


