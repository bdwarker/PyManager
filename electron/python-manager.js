const fs = require('fs');
const path = require('path');
const os = require('os');
const { exec } = require('child_process');
const https = require('https');
const { promisify } = require('util');

const execAsync = promisify(exec);
const mkdirAsync = promisify(fs.mkdir);
const readdirAsync = promisify(fs.readdir);
const statAsync = promisify(fs.stat);

const BASE_DIR = path.join(os.homedir(), '.pymanager');
const VERSIONS_DIR = path.join(BASE_DIR, 'versions');

// Ensure directories exist
if (!fs.existsSync(BASE_DIR)) fs.mkdirSync(BASE_DIR);
if (!fs.existsSync(VERSIONS_DIR)) fs.mkdirSync(VERSIONS_DIR);

// Generate official versions
const generateOfficialVersions = () => {
    const versions = [
        '3.12.1', '3.12.0',
        '3.11.7', '3.11.6', '3.11.5', '3.11.4', '3.11.3', '3.11.2', '3.11.1', '3.11.0',
        '3.10.11', '3.10.10', '3.10.9', '3.10.8', '3.10.7', '3.10.6', '3.10.5', '3.10.4', '3.10.3', '3.10.2', '3.10.1', '3.10.0',
        '3.9.13', '3.9.12', '3.9.11', '3.9.10', '3.9.9', '3.9.8', '3.9.7', '3.9.6', '3.9.5', '3.9.4', '3.9.2', '3.9.1', '3.9.0',
        '3.8.10', '3.8.9', '3.8.8', '3.8.7', '3.8.6', '3.8.5', '3.8.3', '3.8.2', '3.8.1', '3.8.0',
        '3.7.9', '3.7.8', '3.7.7', '3.7.6', '3.7.5', '3.7.4', '3.7.3', '3.7.2', '3.7.1', '3.7.0',
        '3.6.8', '3.6.7', '3.6.6', '3.6.5', '3.6.4', '3.6.3', '3.6.2', '3.6.1', '3.6.0'
    ];
    return versions.map(v => ({
        version: v,
        url: `https://www.python.org/ftp/python/${v}/python-${v}-amd64.exe`,
        platform: 'win32',
        type: 'official'
    }));
};

const AVAILABLE_VERSIONS = generateOfficialVersions();

async function getInstalledVersions() {
    const versions = [];

    // 1. Check local versions (legacy portable)
    try {
        if (fs.existsSync(VERSIONS_DIR)) {
            const dirs = await readdirAsync(VERSIONS_DIR);
            for (const dir of dirs) {
                const fullPath = path.join(VERSIONS_DIR, dir);
                const stats = await statAsync(fullPath);
                if (stats.isDirectory()) {
                    const pythonExe = path.join(fullPath, 'python.exe');
                    if (fs.existsSync(pythonExe)) {
                        versions.push({ version: dir, path: fullPath, type: 'portable' });
                    }
                }
            }
        }
    } catch (error) {
        console.error('Error listing local versions:', error);
    }

    // 2. Check system python (Windows specific for now)
    try {
        const { stdout } = await execAsync('where python');
        const lines = stdout.split('\r\n').filter(line => line.trim() !== '');
        for (const line of lines) {
            if (line.toLowerCase().endsWith('python.exe')) {
                // Get version
                try {
                    const { stdout: verOut } = await execAsync(`"${line}" --version`);
                    const versionMatch = verOut.trim().match(/Python (\d+\.\d+\.\d+)/);
                    if (versionMatch) {
                        versions.push({
                            version: versionMatch[1] + ' (System)',
                            path: path.dirname(line),
                            type: 'system'
                        });
                    }
                } catch (e) {
                    // Ignore if can't get version
                }
            }
        }
    } catch (error) {
        // 'where' command might fail if python is not in PATH
    }

    // 3. Check common Windows paths (Program Files & AppData)
    const commonPaths = [
        path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Python*'),
        path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Python*'),
        path.join(os.homedir(), 'AppData', 'Local', 'Programs', 'Python', 'Python*'),
        'C:\\Python*' // Root installations
    ];

    for (const pattern of commonPaths) {
        const parentDir = path.dirname(pattern);
        if (fs.existsSync(parentDir)) {
            try {
                const subdirs = await readdirAsync(parentDir);
                for (const subdir of subdirs) {
                    // Check for Python directories (Python311, Python312, etc.)
                    if (subdir.toLowerCase().startsWith('python') && !subdir.toLowerCase().includes('launcher')) {
                        const fullPath = path.join(parentDir, subdir);
                        const pythonExe = path.join(fullPath, 'python.exe');

                        if (fs.existsSync(pythonExe)) {
                            // Avoid duplicates if already found via PATH
                            // Normalize paths for comparison
                            const normalizedPath = path.normalize(fullPath).toLowerCase();
                            const isDuplicate = versions.some(v => path.normalize(v.path).toLowerCase() === normalizedPath);

                            if (!isDuplicate) {
                                versions.push({
                                    version: subdir + ' (Detected)',
                                    path: fullPath,
                                    type: 'system'
                                });
                            }
                        }
                    }
                }
            } catch (e) {
                console.error(`Error scanning ${parentDir}:`, e);
            }
        }
    }

    // Sort versions
    return versions.sort((a, b) => b.version.localeCompare(a.version));
}

async function getAvailableVersions() {
    return AVAILABLE_VERSIONS;
}

function downloadFile(url, destPath, onProgress) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(destPath);
        https.get(url, (response) => {
            if (response.statusCode !== 200) {
                reject(new Error(`Failed to download: ${response.statusCode}`));
                return;
            }

            const totalSize = parseInt(response.headers['content-length'], 10);
            let downloaded = 0;

            response.on('data', (chunk) => {
                downloaded += chunk.length;
                file.write(chunk);
                if (onProgress && totalSize) {
                    onProgress(downloaded / totalSize);
                }
            });

            response.on('end', () => {
                file.end();
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(destPath, () => { });
            reject(err);
        });
    });
}

async function installVersion(versionObj, onProgress) {
    const { version, url, type, addToPath } = versionObj;

    if (type === 'official') {
        const installerName = `python-${version}-amd64.exe`;
        const installerPath = path.join(BASE_DIR, installerName);

        console.log(`Downloading ${version} installer...`);
        await downloadFile(url, installerPath, onProgress);

        console.log(`Running installer for ${version}...`);

        return new Promise((resolve, reject) => {
            // Run installer silently
            // PrependPath=1 if addToPath is true, else 0
            const prependPathVal = addToPath ? 1 : 0;
            const command = `"${installerPath}" /passive InstallAllUsers=1 PrependPath=${prependPathVal} Include_test=0`;

            console.log(`Executing: ${command}`);

            exec(command, (error, stdout, stderr) => {
                if (error) {
                    console.error(`Installer failed: ${error.message}`);
                    reject(error);
                    return;
                }
                console.log('Installation complete');
                // Cleanup installer
                try { fs.unlinkSync(installerPath); } catch (e) { }
                resolve('System Install Complete');
            });
        });
    } else {
        // Fallback or legacy portable support
        throw new Error("Only official installers are supported in this version.");
    }
}

async function getPipPackages(pythonPath) {
    // pythonPath should be the folder containing python.exe OR the python.exe itself
    let pythonExe = pythonPath;

    // If it's a directory, append python.exe
    try {
        if (fs.existsSync(pythonPath) && fs.statSync(pythonPath).isDirectory()) {
            pythonExe = path.join(pythonPath, 'python.exe');
        }
    } catch (e) {
        // Path might not exist or be invalid
    }

    if (!fs.existsSync(pythonExe)) {
        // Try to find it in VERSIONS_DIR just in case (fallback)
        const localPath = path.join(VERSIONS_DIR, pythonPath, 'python.exe');
        if (fs.existsSync(localPath)) {
            pythonExe = localPath;
        } else {
            // If still not found, throw error but log it
            console.error(`Python executable not found at: ${pythonExe}`);
            throw new Error(`Python executable not found at ${pythonExe}`);
        }
    }

    try {
        const { stdout } = await execAsync(`"${pythonExe}" -m pip list --format=json`);
        return JSON.parse(stdout);
    } catch (error) {
        console.error('Error getting pip packages:', error);
        return [];
    }
}

module.exports = {
    getInstalledVersions,
    getAvailableVersions,
    installVersion,
    getPipPackages
};
