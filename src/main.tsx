import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { App, ErrorBoundary } from './App'
import './styles.css'
import './visual.css'
import './ux-refinement.css'

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><ErrorBoundary><HashRouter><App/></HashRouter></ErrorBoundary></React.StrictMode>
)
// No automatic activation while editing. Native browser lifecycle handles update.
if(import.meta.env.PROD && 'serviceWorker' in navigator){
  window.addEventListener('load',()=>{void navigator.serviceWorker.register('/sw.js').catch(err=>console.warn('MHO Companion SW registration failed',err))})
}
