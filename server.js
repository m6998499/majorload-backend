const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET_KEY = 'majorload_secret_key_dev'; // In production, use process.env.SECRET_KEY

// Middleware
app.use(cors());
app.use(express.json());

// --- IN-MEMORY DATA STORE ---

const users = [
  { id: 1, email: 'demo@majorload.com', password: 'password', company: 'Carrier One', role: 'carrier' }
];

let loads = [
  {
    id: 'L-10234',
    origin: { city: 'Dallas', state: 'TX' },
    destination: { city: 'Chicago', state: 'IL' },
    pickupDate: '2024-06-01',
    equipment: 'Reefer',
    weight: 42000,
    distance: 926,
    price: 2400,
    ratePerMile: 2.59,
    commodity: 'Frozen Food',
    status: 'Open',
    company: 'Arctic Logistics',
    postedTime: '10 mins ago',
    deadhead: 12,
    creditScore: 98,
    daysToPay: 21
  },
  {
    id: 'L-10235',
    origin: { city: 'Atlanta', state: 'GA' },
    destination: { city: 'Miami', state: 'FL' },
    pickupDate: '2024-06-02',
    equipment: 'Van',
    weight: 35000,
    distance: 663,
    price: 1800,
    ratePerMile: 2.71,
    commodity: 'Consumer Electronics',
    status: 'Open',
    company: 'Swift Move Inc.',
    postedTime: '22 mins ago',
    deadhead: 45,
    creditScore: 88,
    daysToPay: 30
  }
];

let trucks = [
  {
    id: 'T-501',
    origin: 'Dallas, TX',
    destination: 'Anywhere',
    equipment: 'Reefer',
    availableDate: '2024-06-01',
    status: 'Active'
  }
];

// --- ROUTES: AUTH ---

// POST /register
app.post('/register', (req, res) => {
  const { email, password, company, role } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password required' });
  }

  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const newUser = {
    id: users.length + 1,
    email,
    password, // Note: In production, hash this password!
    company: company || 'New Carrier',
    role: role || 'carrier'
  };
  
  users.push(newUser);
  res.status(201).json({ message: 'User registered successfully', user: { id: newUser.id, email: newUser.email } });
});

// POST /login
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET_KEY, { expiresIn: '24h' });
  
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      company: user.company,
      role: user.role
    }
  });
});

// GET /profile
app.get('/profile', (req, res) => {
  // Mock profile return. In a real app, verify token from headers first.
  const mockUser = users[0];
  res.json(mockUser);
});

// --- ROUTES: LOADS ---

// GET /loads
app.get('/loads', (req, res) => {
  res.json(loads);
});

// GET /loads/:id
app.get('/loads/:id', (req, res) => {
  const load = loads.find(l => l.id === req.params.id);
  if (!load) return res.status(404).json({ message: 'Load not found' });
  res.json(load);
});

// POST /loads
app.post('/loads', (req, res) => {
  const data = req.body;
  const newLoad = {
    id: `L-${Math.floor(Math.random() * 100000)}`,
    ...data,
    status: 'Open',
    postedTime: 'Just now'
  };
  loads.unshift(newLoad);
  res.status(201).json(newLoad);
});

// DELETE /loads/:id
app.delete('/loads/:id', (req, res) => {
  const initialLength = loads.length;
  loads = loads.filter(l => l.id !== req.params.id);
  
  if (loads.length === initialLength) {
    return res.status(404).json({ message: 'Load not found' });
  }
  
  res.json({ message: 'Load deleted successfully' });
});

// --- ROUTES: TRUCKS ---

// GET /trucks
app.get('/trucks', (req, res) => {
  res.json(trucks);
});

// POST /trucks
app.post('/trucks', (req, res) => {
  const data = req.body;
  const newTruck = {
    id: `T-${Math.floor(Math.random() * 10000)}`,
    ...data,
    status: 'Active'
  };
  trucks.unshift(newTruck);
  res.status(201).json(newTruck);
});

// GET /trucks/:id
app.get('/trucks/:id', (req, res) => {
  const truck = trucks.find(t => t.id === req.params.id);
  if (!truck) return res.status(404).json({ message: 'Truck posting not found' });
  res.json(truck);
});

// --- ROUTES: DASHBOARD ---

// GET /dashboard
app.get('/dashboard', (req, res) => {
  // Calculate mock stats
  const totalVolume = loads.length;
  const avgRate = loads.reduce((acc, curr) => acc + (curr.ratePerMile || 0), 0) / (totalVolume || 1);
  
  res.json({
    summary: {
      activeLoads: totalVolume,
      activeTrucks: trucks.length,
      averageRatePerMile: parseFloat(avgRate.toFixed(2)),
      marketTrend: 'up',
      revenue: 14500 // Mock revenue
    },
    recentActivity: [
      { id: 1, text: 'New load matched: Dallas to Chicago', time: '5m ago' },
      { id: 2, text: 'Truck TP-101 viewed by 3 brokers', time: '15m ago' },
      { id: 3, text: 'Subscription renewed', time: '1d ago' }
    ]
  });
});

// --- ROOT & SERVER ---

app.get('/', (req, res) => {
  res.send('MajorLOAD API is running. Ready for business.');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});