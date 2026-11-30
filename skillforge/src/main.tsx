import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/sofia-sans/greek-400.css'
import '@fontsource/sofia-sans/latin-400.css'
import '@fontsource/sofia-sans/greek-700.css'
import '@fontsource/sofia-sans/latin-700.css'
import '@fontsource/sofia-sans-condensed/greek-800.css'
import '@fontsource/sofia-sans-condensed/latin-800.css'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
