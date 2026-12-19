import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource/instrument-serif'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource/dancing-script/500.css'
import './styles.css'
import App from './App'

createRoot(document.getElementById('root')!).render(<App />)
