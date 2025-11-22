import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import VersionList from './components/VersionList'
import Store from './components/Store'
import PipManager from './components/PipManager'
import Settings from './components/Settings'

function App() {
  const [activeTab, setActiveTab] = useState('installed');

  if (!window.electronAPI) {
    return (
      <div className="app-container" style={{ padding: 20, color: 'red' }}>
        <h1>Error: Electron API not available</h1>
        <p>The preload script failed to load. Please restart the application.</p>
      </div>
    )
  }

  return (
    <div className="app-container">
      <div className="title-bar">PyManager</div>
      <div className="main-content">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="content-area">
          {activeTab === 'installed' && <VersionList />}
          {activeTab === 'store' && <Store />}
          {activeTab === 'pip' && <PipManager />}
          {activeTab === 'settings' && <Settings />}
        </main>
      </div>
    </div>
  )
}

export default App
