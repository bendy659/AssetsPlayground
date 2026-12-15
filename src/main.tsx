import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/global.css'
import './styles/modrinth.css'
import './styles/curseforge.css'
import './styles/youtube.css'
import './styles/discord.css'
import './styles/telegram.css'
import App from './App'
import { startDevServerHeartbeat } from './utils/serverHeartbeat'

startDevServerHeartbeat()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
