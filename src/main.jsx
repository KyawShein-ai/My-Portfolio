import React from 'react'
import ReactDOM from 'react-dom/client'
import AOS from 'aos'
import App from './App.jsx'
import './index.css'

AOS.init({
  duration: 800,
  once: true,
  disable: 'mobile',
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
