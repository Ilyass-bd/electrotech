import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/sora'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/ibm-plex-sans-arabic/400.css'
import '@fontsource/ibm-plex-sans-arabic/500.css'
import '@fontsource/ibm-plex-sans-arabic/700.css'
import config from '../site.config.json'
import './styles.css'
import App from './App.jsx'

// Colours come from the settings file; set them before the first paint.
for (const [key, value] of Object.entries(config.colors)) document.documentElement.style.setProperty(`--${key}`, value)

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
