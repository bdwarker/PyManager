import React from 'react';
import { HardDrive, Download, Package, Settings as SettingsIcon } from 'lucide-react';

function Sidebar({ activeTab, setActiveTab }) {
    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h2>Menu</h2>
            </div>
            <nav className="sidebar-nav">
                <button
                    onClick={() => setActiveTab('installed')}
                    className={activeTab === 'installed' ? 'active' : ''}
                >
                    <HardDrive size={18} />
                    <span>Installed</span>
                </button>
                <button
                    onClick={() => setActiveTab('store')}
                    className={activeTab === 'store' ? 'active' : ''}
                >
                    <Download size={18} />
                    <span>Store</span>
                </button>
                <button
                    onClick={() => setActiveTab('pip')}
                    className={activeTab === 'pip' ? 'active' : ''}
                >
                    <Package size={18} />
                    <span>Pip Manager</span>
                </button>
                <button
                    onClick={() => setActiveTab('settings')}
                    className={activeTab === 'settings' ? 'active' : ''}
                >
                    <SettingsIcon size={18} />
                    <span>Settings</span>
                </button>
            </nav>
        </aside>
    );
}

export default Sidebar;
