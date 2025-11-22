import React, { useEffect, useState } from 'react';
import { Terminal, Folder } from 'lucide-react';

function VersionList() {
    const [versions, setVersions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadVersions();
    }, []);

    const loadVersions = async () => {
        setLoading(true);
        try {
            const v = await window.electronAPI.getVersions();
            setVersions(v);
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading">Loading versions...</div>;
    if (error) return <div className="error-state">Error loading versions: {error}</div>;

    return (
        <div className="version-list-container">
            <header className="content-header">
                <h1>Installed Versions</h1>
                <p>Manage your local Python environments.</p>
            </header>

            <div className="versions-grid">
                {versions.length === 0 ? (
                    <div className="empty-state">No versions installed. Go to the Store to download one.</div>
                ) : (
                    versions.map((v) => (
                        <div key={v.version} className="version-card">
                            <div className="version-icon">
                                <Terminal size={32} color="#89b4fa" />
                            </div>
                            <div className="version-info">
                                <h3>Python {v.version}</h3>
                                <p className="version-path" title={v.path}>{v.path}</p>
                            </div>
                            <div className="version-actions">
                                <button className="btn-secondary" onClick={() => navigator.clipboard.writeText(v.path)}>
                                    <Folder size={16} /> Copy Path
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default VersionList;
