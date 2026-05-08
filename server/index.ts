import express from 'express';
import cors from 'cors';
import type { InventoryResponse, Product, Source, CustomerProfit, User } from '../src/types.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// In-memory data store
let inventory: InventoryResponse = {
  products: [
    {
      id: 'p1',
      name: 'Laptop',
      barcode: '123456789',
      stock: 10,
      source: 'Supplier A',
      expiryDate: '2025-12-31',
      stockLocations: [
        {
          id: 'sl1',
          location: 'Warehouse A - Shelf 1',
          quantity: 5,
          purchaseDate: '2024-01-01',
          expiryDate: '2025-12-31'
        },
        {
          id: 'sl2',
          location: 'Warehouse B - Shelf 2',
          quantity: 5,
          purchaseDate: '2024-01-01',
          expiryDate: '2025-12-31'
        }
      ]
    }
  ],
  sources: [
    {
      id: 's1',
      name: 'Supplier A',
      location: 'New York'
    }
  ],
  bestCustomers: [
    {
      id: 'c1',
      name: 'Customer A',
      profit: 1000
    }
  ],
  users: [
    {
      id: 'u1',
      username: 'admin',
      password: 'admin'
    }
  ]
};

// API Routes
app.get('/api/inventory', (req, res) => {
  res.json(inventory);
});

app.post('/api/inventory/stock', (req, res) => {
  const { productId, sourceId, quantity, storageLocation } = req.body as {
    productId: string;
    sourceId: string;
    quantity: number;
    storageLocation: string;
  };

  const product = inventory.products.find((item) => item.id === productId);
  const source = inventory.sources.find((item) => item.id === sourceId);

  if (!product || !source || !quantity || quantity <= 0 || !storageLocation) {
    res.status(400).json({ error: 'Missing or invalid stock update payload.' });
    return;
  }

  product.stock += quantity;
  product.source = source.name;

  // Add new stock location entry
  if (!product.stockLocations) {
    product.stockLocations = [];
  }

  product.stockLocations.push({
    id: `sl${Date.now()}`,
    location: storageLocation,
    quantity,
    purchaseDate: new Date().toISOString().split('T')[0],
    expiryDate: product.expiryDate
  });

  res.json(inventory);
});

app.post('/api/inventory/sell', (req, res) => {
  const { productId, customerId, quantity, storageLocationId } = req.body as {
    productId: string;
    customerId: string;
    quantity: number;
    storageLocationId: string;
  };

  const product = inventory.products.find((item) => item.id === productId);
  const customer = inventory.bestCustomers.find((item) => item.id === customerId);

  if (!product || !customer || !quantity || quantity <= 0 || !storageLocationId) {
    res.status(400).json({ error: 'Missing or invalid sale payload.' });
    return;
  }

  const location = product.stockLocations?.find(loc => loc.id === storageLocationId);
  if (!location || location.quantity < quantity) {
    res.status(400).json({ error: 'Insufficient stock at selected location.' });
    return;
  }

  product.stock -= quantity;
  location.quantity -= quantity;

  // Remove location if empty
  if (location.quantity === 0) {
    product.stockLocations = product.stockLocations?.filter(loc => loc.id !== storageLocationId);
  }

  // Update customer profit (simplified calculation)
  customer.profit += quantity * 10; // Assuming $10 profit per unit

  res.json(inventory);
});

app.post('/api/products', (req, res) => {
  const { name, barcode, initialStock, source } = req.body as {
    name: string;
    barcode: string;
    initialStock: number;
    source: string;
  };

  if (!name || !barcode || initialStock < 0 || !source) {
    res.status(400).json({ error: 'Missing or invalid product data.' });
    return;
  }

  const newProduct: Product = {
    id: `p${Date.now()}`,
    name,
    barcode,
    stock: initialStock,
    source,
    expiryDate: '2025-12-31',
    stockLocations: initialStock > 0 ? [{
      id: `sl${Date.now()}`,
      location: 'Main Storage',
      quantity: initialStock,
      purchaseDate: new Date().toISOString().split('T')[0],
      expiryDate: '2025-12-31'
    }] : []
  };

  inventory.products.push(newProduct);
  res.json(inventory);
});

app.post('/api/customers', (req, res) => {
  const { name } = req.body as { name: string };

  if (!name) {
    res.status(400).json({ error: 'Missing customer name.' });
    return;
  }

  const newCustomer: CustomerProfit = {
    id: `c${Date.now()}`,
    name,
    profit: 0
  };

  inventory.bestCustomers.push(newCustomer);
  res.json(inventory);
});

app.post('/api/sources', (req, res) => {
  const { name, location } = req.body as { name: string; location: string };

  if (!name || !location) {
    res.status(400).json({ error: 'Missing source data.' });
    return;
  }

  const newSource: Source = {
    id: `s${Date.now()}`,
    name,
    location
  };

  inventory.sources.push(newSource);
  res.json(inventory);
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body as { username: string; password: string };

  const user = inventory.users.find(u => u.username === username && u.password === password);
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  res.json({ user });
});

app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body as { username: string; password: string };

  if (!username || !password) {
    res.status(400).json({ error: 'Missing user data.' });
    return;
  }

  const existingUser = inventory.users.find(u => u.username === username);
  if (existingUser) {
    res.status(400).json({ error: 'Username already exists.' });
    return;
  }

  const newUser: User = {
    id: `u${Date.now()}`,
    username,
    password
  };

  inventory.users.push(newUser);
  res.json({ user: newUser });
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  inventory.products = inventory.products.filter(p => p.id !== id);
  res.json(inventory);
});

app.delete('/api/customers/:id', (req, res) => {
  const { id } = req.params;
  inventory.bestCustomers = inventory.bestCustomers.filter(c => c.id !== id);
  res.json(inventory);
});

app.delete('/api/sources/:id', (req, res) => {
  const { id } = req.params;
  inventory.sources = inventory.sources.filter(s => s.id !== id);
  res.json(inventory);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});