# Cross Platform Application Launcher - Setup & Build Guide

## Quick Setup (3 Steps)

### Step 1: Setup

Run the automated setup script:

```powershell
.\setup.bat
```

This will:

- Install backend dependencies (Express, CORS, etc.)
- Install frontend dependencies (React, Axios, etc.)
- Build the frontend React app

### Step 2: Start Server

Run the start script:

```powershell
.\start.bat
```

The server will start on port 2354 and display the network URL.

### Step 3: Access from Any Device

- **Local**: http://localhost:2354/Launcher
- **Network**: http://[YOUR-IP]:2354/Launcher

---

## Manual Build Instructions

If you prefer to build manually or the batch files don't work:

### 1. Install Node.js Dependencies

**Backend:**

```powershell
cd backend
npm install
```

**Frontend:**

```powershell
cd frontend
npm install
```

### 2. Build Frontend

```powershell
cd frontend
npm run build
```

This creates an optimized production build in `frontend/build/`

### 3. Start Server

```powershell
cd backend
node server.js
```

---

## Development Mode

For development with hot-reload:

**Terminal 1 - Backend:**

```powershell
cd backend
npm run dev
```

**Terminal 2 - Frontend:**

```powershell
cd frontend
npm start
```

Frontend dev server runs on http://localhost:3000
Backend server runs on http://localhost:2354

---

## File Structure After Build

```
app-launcher/
├── backend/
│   ├── node_modules/        (generated)
│   ├── applications.json    (generated on first run)
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── build/              (generated - production build)
│   ├── node_modules/       (generated)
│   ├── public/
│   ├── src/
│   └── package.json
├── setup.bat
├── start.bat
└── build.bat
```

---

## Creating Executable (Optional)

To create a standalone Windows executable:

1. Install pkg globally:

```powershell
npm install -g pkg
```

2. Create executable:

```powershell
cd backend
pkg server.js --targets node18-win-x64 --output ../dist/app-launcher.exe
```

3. Copy the frontend build folder next to the .exe:

```
dist/
├── app-launcher.exe
└── frontend/
    └── build/
```

---

## Troubleshooting

### Port Already in Use

If port 2354 is already in use, edit `backend/server.js` and change the PORT constant.

### Cannot Access from Network

- Check Windows Firewall settings
- Ensure devices are on the same network
- Verify the IP address displayed on server startup

### Applications Not Launching

- Ensure the application path is correct
- Check that the .exe file exists
- Run the server with administrator privileges if needed

### Build Errors

- Ensure Node.js v14+ is installed
- Clear node_modules and reinstall:
  ```powershell
  rm -r node_modules
  npm install
  ```

---

## Testing the Application

1. **Test Locally First**

   - Start server with `start.bat`
   - Open http://localhost:2354/Launcher
   - Try launching an application

2. **Test from Mobile Device**

   - Connect mobile device to same WiFi
   - Open browser on mobile
   - Navigate to http://[SERVER-IP]:2354/Launcher
   - Tap an application icon

3. **Test Settings (Windows Only)**
   - Click settings icon (⚙️)
   - Add a new application
   - Test launching the new app
   - Remove an application

---

## Dependencies Installed

### Backend

- express: ^4.18.2 (Web framework)
- cors: ^2.8.5 (Cross-Origin Resource Sharing)
- body-parser: ^1.20.2 (Parse request bodies)
- uuid: ^9.0.0 (Generate unique IDs)
- nodemon: ^3.0.1 (Dev dependency - auto-restart)

### Frontend

- react: ^18.2.0 (UI library)
- react-dom: ^18.2.0 (React DOM rendering)
- react-router-dom: ^6.20.0 (Routing)
- axios: ^1.6.0 (HTTP client)
- react-scripts: 5.0.1 (Build tooling)

---

## Build Time Estimates

- Initial setup: 2-5 minutes (depending on internet speed)
- Frontend build: 30-60 seconds
- Total first-time setup: ~5 minutes

---

## Platform Requirements

- **Windows**: Full functionality (recommended)
- **Node.js**: v14 or higher
- **npm**: v6 or higher
- **Browsers**: Chrome, Firefox, Safari, Edge (latest versions)
- **Network**: WiFi or LAN for remote access

---

## Production Deployment

For production deployment:

1. Build the frontend: `npm run build`
2. Set NODE_ENV: `$env:NODE_ENV="production"`
3. Use a process manager like PM2:
   ```powershell
   npm install -g pm2
   cd backend
   pm2 start server.js --name app-launcher
   ```

---

## Cleaning Build Artifacts

To clean all generated files:

```powershell
# Remove node_modules
rm -r backend\node_modules
rm -r frontend\node_modules

# Remove build folder
rm -r frontend\build

# Remove data file (optional)
rm backend\applications.json
```

Then run `setup.bat` again to rebuild.

---

**Ready to start? Run `.\setup.bat` now!**
