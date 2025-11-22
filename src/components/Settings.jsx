import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save } from 'lucide-react';

function Settings() {
    const [addToPath, setAddToPath] = useState(true);

    useEffect(() => {
        const saved = localStorage.getItem('pymanager_add_to_path');
        if (saved !== null) {
            setAddToPath(saved === 'true');
        }
    }, []);

    const handleToggle = (e) => {
        const checked = e.target.checked;
        setAddToPath(checked);
        localStorage.setItem('pymanager_add_to_path', checked);
    };

    return (
        <div className="settings-container">
            <header className="content-header">
                <h1>Settings</h1>
                <p>Configure application preferences.</p>
            </header>

            <div className="settings-section">
                <h2>Installation Defaults</h2>
                <div className="setting-item">
                    <div className="setting-info">
                        <label htmlFor="add-to-path">Add to PATH</label>
                        <p>Automatically add installed Python versions to the system PATH environment variable.</p>
                    </div>
                    <div className="setting-control">
                        <label className="switch">
                            <input
                                type="checkbox"
                                id="add-to-path"
                                checked={addToPath}
                                onChange={handleToggle}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Settings;
