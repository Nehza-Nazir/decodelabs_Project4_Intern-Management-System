const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for external requests
app.use(cors());

// HTTP Request Logging
app.use(morgan('dev'));

// Parse incoming JSON payloads
app.use(express.json());

// Path to data vault
const DATA_FILE = path.join(__dirname, 'data', 'interns.json');

// Helper function to read database file
function readDatabase() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      // Ensure data directory and file exist
      fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
      fs.writeFileSync(DATA_FILE, JSON.stringify([]));
      return [];
    }
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database file:', error);
    throw new Error('Database Read Error');
  }
}

// Helper function to write database file
function writeDatabase(data) {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing to database file:', error);
    throw new Error('Database Write Error');
  }
}

// Serve static frontend files from 'frontend' folder
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// --- API Endpoints ---

// 1. GET /api/interns - Retrieve all interns
app.get('/api/interns', (req, res) => {
  try {
    const interns = readDatabase();
    res.status(200).json(interns);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve interns.' });
  }
});

// 2. POST /api/interns - Register a new intern
app.post('/api/interns', (req, res) => {
  try {
    const { name, email, contact, role, skills, startDate, status } = req.body;

    // Validation
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Name is required and cannot be empty.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }
    if (!contact || contact.trim() === '') {
      return res.status(400).json({ error: 'Contact number is required and cannot be empty.' });
    }
    if (!role || role.trim() === '') {
      return res.status(400).json({ error: 'Role is required.' });
    }

    const interns = readDatabase();

    // Check if email already registered (semantic validation)
    const emailExists = interns.some(i => i.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      return res.status(422).json({ error: 'An intern with this email address already exists.' });
    }

    // Generate unique ID: INT-2026-XXX
    const nextNum = interns.length > 0 
      ? Math.max(...interns.map(i => {
          const match = i.id.match(/INT-2026-(\d+)/);
          return match ? parseInt(match[1], 10) : 0;
        })) + 1 
      : 1;
    const newId = `INT-2026-${String(nextNum).padStart(3, '0')}`;

    const newIntern = {
      id: newId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      contact: contact.trim(),
      role: role.trim(),
      skills: Array.isArray(skills) ? skills.map(s => s.trim()).filter(Boolean) : [],
      startDate: startDate || new Date().toISOString().split('T')[0],
      status: status || 'Active'
    };

    interns.push(newIntern);
    writeDatabase(interns);

    res.status(201).json(newIntern);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create intern registration.' });
  }
});

// 3. PUT /api/interns/:id - Full update of an intern's profile
app.put('/api/interns/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, contact, role, skills, startDate, status } = req.body;

    // Validation
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Name is required and cannot be empty.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }
    if (!contact || contact.trim() === '') {
      return res.status(400).json({ error: 'Contact number is required and cannot be empty.' });
    }
    if (!role || role.trim() === '') {
      return res.status(400).json({ error: 'Role is required.' });
    }

    const interns = readDatabase();
    const index = interns.findIndex(i => i.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Intern with ID ${id} not found.` });
    }

    // Check email uniqueness for other interns
    const emailConflict = interns.some((i, idx) => idx !== index && i.email.toLowerCase() === email.toLowerCase());
    if (emailConflict) {
      return res.status(422).json({ error: 'This email is already in use by another intern.' });
    }

    // Replace the entire resource at the index
    const updatedIntern = {
      id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      contact: contact.trim(),
      role: role.trim(),
      skills: Array.isArray(skills) ? skills.map(s => s.trim()).filter(Boolean) : [],
      startDate: startDate || interns[index].startDate,
      status: status || interns[index].status
    };

    interns[index] = updatedIntern;
    writeDatabase(interns);

    res.status(200).json(updatedIntern);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update intern profile.' });
  }
});

// 4. PATCH /api/interns/:id - Partial update of contact number
app.patch('/api/interns/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { contact } = req.body;

    if (contact === undefined || contact.trim() === '') {
      return res.status(400).json({ error: 'Contact number is required for partial updates.' });
    }

    const interns = readDatabase();
    const index = interns.findIndex(i => i.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Intern with ID ${id} not found.` });
    }

    // Update only the contact field
    interns[index].contact = contact.trim();
    writeDatabase(interns);

    res.status(200).json(interns[index]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update contact info.' });
  }
});

// 5. DELETE /api/interns/:id - Remove an intern record
app.delete('/api/interns/:id', (req, res) => {
  try {
    const { id } = req.params;
    const interns = readDatabase();
    const index = interns.findIndex(i => i.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Intern with ID ${id} not found.` });
    }

    // Remove the item
    const deletedIntern = interns.splice(index, 1)[0];
    writeDatabase(interns);

    res.status(200).json({ message: `Intern ${deletedIntern.name} (ID: ${id}) successfully deleted.`, id });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete intern record.' });
  }
});

// Error handling middleware for malformed JSON request bodies
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload format.' });
  }
  next(err);
});

// Catch-all route to serve the frontend single page app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// Start listening
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`Server is running in active state.`);
  console.log(`Local Access: http://localhost:${PORT}`);
  console.log(`=========================================`);
});
