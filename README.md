# PyManager

## Overview
PyManager is a cross‑platform desktop application built with **Electron**, **React**, and **Vite**. It lets you:
- Detect and list all Python installations on your system (system, portable, and versions installed via the app).
- Browse and download official Python installers (3.6 – latest) directly from python.org.
- Automatically add the newly installed version to the system **PATH** (user‑configurable in Settings).
- View and manage `pip` packages for each installed Python version.

## Prerequisites
- Node.js (>=18) and npm
- Windows 10/11 (the app is currently Windows‑focused; macOS/Linux support is planned)

## Installation & Development
```bash
# Clone the repository
git clone https://github.com/bdwarker/PyManager.git
cd PyManager

# Install dependencies
npm install

# Run the app in development mode
npm run electron:dev
```
The command launches Vite to build the React UI and then starts Electron.

## Usage
1. **Installed Tab** – View all detected Python versions.
2. **Store Tab** – Browse and download official Python installers (3.6 – latest) directly from python.org.
3. **Pip Manager** – View and manage `pip` packages for each installed Python version.
4. **Settings** – Toggle *Add installed version to PATH*.