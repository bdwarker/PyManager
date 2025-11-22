import React, { useEffect, useState } from 'react';
import { Download, Check, Loader2 } from 'lucide-react';

function Store() {
    const [available, setAvailable] = useState([]);
    const [installing, setInstalling] = useState(null); // version string
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        loadAvailable();

        const handleProgress = (value) => {
            setProgress(value);
        };

        window.electronAPI.onProgress(handleProgress);

        return () => {
            window.electronAPI.removeProgressListeners();
        };
    }, []);

    const loadAvailable = async () => {
        const v = await window.electronAPI.getAvailableVersions();
        setAvailable(v);
    };

    const handleInstall = async (versionObj) => {
        if (installing) return;
        setInstalling(versionObj.version);
        setProgress(0);

        // Read settings
        const addToPath = localStorage.getItem('pymanager_add_to_path') === 'true';

        try {
            await window.electronAPI.installVersion({ ...versionObj, addToPath });
            alert(`Python ${versionObj.version} installed successfully!`);
        } catch (err) {
            alert(`Failed to install: ${err.message}`);
        } finally {
            setInstalling(null);
            setProgress(0);
        }
    };

    return (
        <div className="store-container">
            <header className="content-header">
                <h1>Version Store</h1>
                <p>Download portable Python builds.</p>
            </header>

            <div className="versions-list">
                {available.map((v) => (
                    <div key={v.version} className="store-item">
                        <div className="store-item-info">
                            <h3>Python {v.version}</h3>
                            <span className="tag">{v.platform}</span>
                        </div>
                        <div className="store-item-action">
                            {installing === v.version ? (
                                <div className="progress-container">
                                    <div className="progress-bar" style={{ width: `${progress * 100}%` }}></div>
                                    <span className="progress-text">{Math.round(progress * 100)}%</span>
                                </div>
                            ) : (
                                <button className="btn-primary" onClick={() => handleInstall(v)} disabled={!!installing}>
                                    <Download size={16} /> Download
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Store;
