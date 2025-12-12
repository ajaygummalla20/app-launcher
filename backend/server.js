const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const { exec, spawn } = require('child_process');
const os = require('os');

const app = express();
const PORT = 2354;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from React build
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Data storage file
const DATA_FILE = path.join(__dirname, 'applications.json');

// Active process tracking
let activeProcesses = new Map();

// Initialize data file if it doesn't exist
function initializeDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    const defaultData = {
      applications: [
        {
          id: '1',
          name: 'Google Chrome',
          path: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          parameter: 'google.com',
          icon: 'chrome'
        },
        {
          id: '2',
          name: 'Chrome YouTube',
          path: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          parameter: 'youtube.com',
          icon: 'youtube'
        }
      ]
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
  }
}

// Load applications from file
function loadApplications() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading applications:', error);
    return { applications: [] };
  }
}

// Save applications to file
function saveApplications(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving applications:', error);
    return false;
  }
}

// Get network IP address
function getNetworkIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// API Routes

// Get all applications
app.get('/api/applications', (req, res) => {
  const data = loadApplications();
  res.json(data.applications);
});

// Add new application
app.post('/api/applications', (req, res) => {
  const { name, path, parameter, icon } = req.body;
  
  if (!name || !path) {
    return res.status(400).json({ error: 'Name and path are required' });
  }

  const data = loadApplications();
  const newApp = {
    id: Date.now().toString(),
    name,
    path,
    parameter: parameter || '',
    icon: icon || 'app'
  };

  data.applications.push(newApp);
  
  if (saveApplications(data)) {
    res.status(201).json(newApp);
  } else {
    res.status(500).json({ error: 'Failed to save application' });
  }
});

// Update application
app.put('/api/applications/:id', (req, res) => {
  const { id } = req.params;
  const { name, path, parameter, icon } = req.body;

  const data = loadApplications();
  const appIndex = data.applications.findIndex(app => app.id === id);

  if (appIndex === -1) {
    return res.status(404).json({ error: 'Application not found' });
  }

  data.applications[appIndex] = {
    ...data.applications[appIndex],
    name: name || data.applications[appIndex].name,
    path: path || data.applications[appIndex].path,
    parameter: parameter !== undefined ? parameter : data.applications[appIndex].parameter,
    icon: icon || data.applications[appIndex].icon
  };

  if (saveApplications(data)) {
    res.json(data.applications[appIndex]);
  } else {
    res.status(500).json({ error: 'Failed to update application' });
  }
});

// Delete application
app.delete('/api/applications/:id', (req, res) => {
  const { id } = req.params;

  const data = loadApplications();
  const initialLength = data.applications.length;
  data.applications = data.applications.filter(app => app.id !== id);

  if (data.applications.length === initialLength) {
    return res.status(404).json({ error: 'Application not found' });
  }

  if (saveApplications(data)) {
    res.json({ message: 'Application deleted successfully' });
  } else {
    res.status(500).json({ error: 'Failed to delete application' });
  }
});

// Launch application
app.post('/api/launch/:id', (req, res) => {
  const { id } = req.params;
  const data = loadApplications();
  const app = data.applications.find(app => app.id === id);

  if (!app) {
    return res.status(404).json({ error: 'Application not found' });
  }

  // Check if file exists
  if (!fs.existsSync(app.path)) {
    return res.status(404).json({ error: 'Application file not found at specified path' });
  }

  try {
    // Kill any existing process for this app
    if (activeProcesses.has(id)) {
      const oldProcess = activeProcesses.get(id);
      try {
        if (process.platform === 'win32') {
          exec(`taskkill /PID ${oldProcess.pid} /F /T`);
        } else {
          oldProcess.kill();
        }
      } catch (err) {
        console.error('Error killing old process:', err);
      }
    }

    // Launch the application
    const args = app.parameter ? [app.parameter] : [];
    const childProcess = spawn(app.path, args, {
      detached: true,
      stdio: 'ignore'
    });

    childProcess.unref();

    // Store the process
    activeProcesses.set(id, childProcess);

    // Clean up when process exits
    childProcess.on('exit', () => {
      activeProcesses.delete(id);
    });

    res.json({ 
      success: true, 
      message: 'Application launched successfully',
      pid: childProcess.pid
    });
  } catch (error) {
    console.error('Error launching application:', error);
    res.status(500).json({ 
      error: 'Failed to launch application',
      details: error.message
    });
  }
});

// Kill application
app.post('/api/kill/:id', (req, res) => {
  const { id } = req.params;

  if (!activeProcesses.has(id)) {
    return res.status(404).json({ error: 'No active process found for this application' });
  }

  try {
    const childProcess = activeProcesses.get(id);
    
    if (process.platform === 'win32') {
      // Use taskkill on Windows to kill the entire process tree
      exec(`taskkill /PID ${childProcess.pid} /F /T`, (error) => {
        if (error) {
          console.error('Error killing process:', error);
          return res.status(500).json({ error: 'Failed to kill process' });
        }
        activeProcesses.delete(id);
        res.json({ success: true, message: 'Application terminated successfully' });
      });
    } else {
      childProcess.kill();
      activeProcesses.delete(id);
      res.json({ success: true, message: 'Application terminated successfully' });
    }
  } catch (error) {
    console.error('Error terminating application:', error);
    res.status(500).json({ error: 'Failed to terminate application' });
  }
});

// Get active processes
app.get('/api/active', (req, res) => {
  const active = Array.from(activeProcesses.keys());
  res.json({ activeApps: active });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', platform: process.platform });
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

// Initialize and start server
initializeDataFile();

app.listen(PORT, '0.0.0.0', () => {
  const ip = getNetworkIP();
  console.log('\n===========================================');
  console.log('  Application Launcher Server Started');
  console.log('===========================================');
  console.log(`\nLocal:    http://localhost:${PORT}/Launcher`);
  console.log(`Network:  http://${ip}:${PORT}/Launcher`);
  console.log('\nAccess from any device on your network!');
  console.log('===========================================\n');
});
