import React, { useEffect, useState } from 'react';
import { Package, Search } from 'lucide-react';

function PipManager() {
    const [versions, setVersions] = useState([]);
    const [selectedVersion, setSelectedVersion] = useState('');
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        loadVersions();
    }, []);

    useEffect(() => {
        if (selectedVersion) {
            loadPackages(selectedVersion);
        }
    }, [selectedVersion]);

    const loadVersions = async () => {
        const v = await window.electronAPI.getVersions();
        setVersions(v);
        if (v.length > 0) setSelectedVersion(v[0].path);
    };

    const loadPackages = async (ver) => {
        setLoading(true);
        try {
            const pkgs = await window.electronAPI.getPipPackages(ver);
            setPackages(pkgs);
        } catch (err) {
            console.error(err);
            setPackages([]);
        } finally {
            setLoading(false);
        }
    };

    const filteredPackages = packages.filter(p =>
        p.name.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="pip-container">
            <header className="content-header">
                <h1>Pip Manager</h1>
                <div className="controls">
                    <select
                        value={selectedVersion}
                        onChange={(e) => setSelectedVersion(e.target.value)}
                        className="version-select"
                    >
                        {versions.map(v => (
                            <option key={v.version} value={v.path}>Python {v.version}</option>
                        ))}
                    </select>
                    <div className="search-box">
                        <Search size={16} />
                        <input
                            type="text"
                            placeholder="Filter packages..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>
                </div>
            </header>

            <div className="packages-table-container">
                {loading ? (
                    <div className="loading">Loading packages...</div>
                ) : (
                    <table className="packages-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Version</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPackages.map((p, i) => (
                                <tr key={i}>
                                    <td>{p.name}</td>
                                    <td>{p.version}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default PipManager;
