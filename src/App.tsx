import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import InventoryDashboard from './components/InventoryDashboard';
import AddStockForm from './components/AddStockForm';
import SellItemsForm from './components/SellItemsForm';
import StorageDetailsPanel from './components/StorageDetailsPanel';
import type { InventoryResponse, User } from './types';

const API_BASE = '/api';

function App() {
  const [inventory, setInventory] = useState<InventoryResponse | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);

  const cachedInventory = useMemo(() => {
    if (!user) return null;
    if (!inventory) {
      const stored = localStorage.getItem(`inventory-${user.id}`);
      return stored ? (JSON.parse(stored) as InventoryResponse) : null;
    }
    return inventory;
  }, [inventory, user]);

  const fetchInventory = async () => {
    if (!user) return;

    try {
      const response = await axios.get<InventoryResponse>(`${API_BASE}/inventory`);
      setInventory(response.data);
      // Save with user-specific key
      localStorage.setItem(`inventory-${user.id}`, JSON.stringify(response.data));
    } catch (error) {
      console.warn('API unavailable, using cached inventory.', error);
      // Load user-specific cached inventory
      const cached = localStorage.getItem(`inventory-${user.id}`);
      if (cached) {
        setInventory(JSON.parse(cached));
      }
    }
  };

  useEffect(() => {
    if (!user) return;

    fetchInventory();
  }, [user]);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.warn('Service worker registration failed:', err);
      });
    }
  }, []);

  // Initialize users from localStorage or create default admin
  useEffect(() => {
    const storedUsers = localStorage.getItem('users');
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    } else {
      // Create default admin user
      const defaultAdmin: User = {
        id: '1',
        username: 'admin',
        password: 'admin'
      };
      setUsers([defaultAdmin]);
      localStorage.setItem('users', JSON.stringify([defaultAdmin]));
    }
  }, []);

  const handleAddStock = async (productId: string, sourceId: string, quantity: number, storageLocation: string) => {
    try {
      const response = await axios.post<InventoryResponse>(`${API_BASE}/inventory/stock`, {
        productId,
        sourceId,
        quantity,
        storageLocation
      });
      setInventory(response.data);
      if (user) {
        localStorage.setItem(`inventory-${user.id}`, JSON.stringify(response.data));
      }
      setStatusMessage(`Added ${quantity} units to ${storageLocation}.`);
    } catch (error) {
      console.error('Unable to add stock', error);
      setStatusMessage('Failed to add stock.');
    }
  };

  const handleSellItems = async (productId: string, customerId: string, quantity: number, storageLocationId: string) => {
    try {
      const response = await axios.post<InventoryResponse>(`${API_BASE}/inventory/sell`, {
        productId,
        customerId,
        quantity,
        storageLocationId
      });
      setInventory(response.data);
      if (user) {
        localStorage.setItem(`inventory-${user.id}`, JSON.stringify(response.data));
      }
      setStatusMessage(`Sold ${quantity} units to customer ${customerId}.`);
    } catch (error) {
      console.error('Unable to sell items', error);
      setStatusMessage('Failed to sell items.');
    }
  };

  const handleLogin = (username: string, password: string) => {
    const foundUser = users.find(u => u.username === username && u.password === password);
    if (foundUser) {
      setIsLoggedIn(true);
      setUser(foundUser);
      const userInventory = localStorage.getItem(`inventory-${foundUser.id}`);
      if (userInventory) {
        setInventory(JSON.parse(userInventory));
      } else {
        const freshInventory: InventoryResponse = {
          products: [],
          sources: [],
          bestCustomers: [],
          users: []
        };
        setInventory(freshInventory);
        localStorage.setItem(`inventory-${foundUser.id}`, JSON.stringify(freshInventory));
      }
    } else {
      throw new Error('Invalid username or password');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
  };

  return (
    <>
      {!isLoggedIn ? (
        <div className="login-placeholder">
          <p>Please log in</p>
        </div>
      ) : (
        <div className="app-shell">
          <header>
            <div className="header-content">
              <div>
                <h1>AI Inventory Management</h1>
                <p>Stock, expiry, barcode scanning, supplier routing, offline mode, and AI-driven recommendations.</p>
              </div>
              <div className="user-info">
              <span>Welcome, {user?.username}!</span>
                <button onClick={handleLogout} className="logout-button">
                  Logout
                </button>
              </div>
            </div>
          </header>

          <section className="grid-layout">
            <InventoryDashboard inventory={cachedInventory} />
            <div className="panel">
              <h2>Best Profit Customers</h2>
              <ul>
                {cachedInventory?.bestCustomers.map((customer) => (
                  <li key={customer.id}>
                    <strong>{customer.name}</strong> — estimated profit ${customer.profit.toFixed(2)}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="grid-layout">
            <AddStockForm
              products={cachedInventory?.products ?? []}
              sources={cachedInventory?.sources ?? []}
              onSubmit={handleAddStock}
            />
            <SellItemsForm
              products={cachedInventory?.products ?? []}
              customers={cachedInventory?.bestCustomers ?? []}
              onSubmit={handleSellItems}
            />
            <StorageDetailsPanel
              products={cachedInventory?.products ?? []}
            />
          </section>

          {statusMessage ? (
            <section className="panel full-width">
              <p>{statusMessage}</p>
            </section>
          ) : null}
        </div>
      )}
    </>
  );
}

export default App;
