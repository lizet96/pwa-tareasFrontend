import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

// Registrar service worker (desde public/service-worker.js)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(() => console.log('Service worker registrado'))
      .catch((err) => console.error('Error registrando service worker:', err))
  })
}

// Renderizar la app
createRoot(document.getElementById('root')).render(<App />)
