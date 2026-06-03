import { createRoot } from 'react-dom/client'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import './index.css'
import App from './App.jsx'

// Register useGSAP hook globally
gsap.registerPlugin(useGSAP)

// Remove StrictMode — GSAP animations double-fire in StrictMode dev
createRoot(document.getElementById('root')).render(<App />)
