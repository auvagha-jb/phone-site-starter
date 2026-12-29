import './styles/tokens.css'
import './styles/base.css'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import { startAnalytics, track } from './lib/analytics'
import { isWide } from './lib/media'
import { shareIdFrom } from './lib/share'
import { isLocked } from './lib/store'

// Note how the visitor arrived, then clean the address so it can be shared again.
const shareId = shareIdFrom(window.location.search)
if (window.location.search) {
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.hash)
}

// The phone is locked at the start of every visit, and a refresh leaves it unlocked.
if (isLocked()) {
  track('visit_started', {
    entry: shareId ? 'shared_link' : 'direct',
    ...(shareId && { share_id: shareId }),
    device: isWide() ? 'laptop' : 'phone',
  })
}

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
void startAnalytics()
