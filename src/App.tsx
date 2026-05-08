import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import InventoryDashboard from './components/InventoryDashboard';
import BarcodeScanner from './components/BarcodeScanner';
import AddStockForm from './components/AddStockForm';
import SellItemsForm from './components/SellItemsForm';
import StorageDetailsPanel from './components/StorageDetailsPanel';
import AddProductForm from './components/AddProductForm';
import AddCustomerForm from './components/AddCustomerForm';
import AddSourceForm from './components/AddSourceForm';
import RemoveProductForm from './components/RemoveProductForm';
import RemoveCustomerForm from './components/RemoveCustomerForm';
import RemoveSourceForm from './components/RemoveSourceForm';
import Login from './components/Login';
import OfflineNotice from './components/OfflineNotice';
import type { InventoryResponse, PathResult, Recommendation, User } from './types';

const API_BASE = '/api';

function App() {
  const [inventory, setInventory] = useState<InventoryResponse | null>(null);
  const [pathResult, setPathResult] = useState<PathResult | null>(null);
  const [barcodeResult, setBarcodeResult] = useState<string>('Scan a barcode to find data.');
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [offline, setOffline] = useState(!navigator.onLine);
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

    const fetchRecommendations = async () => {
      try {
        const response = await axios.get<{ recommendations: Recommendation[] }>(
          `${API_BASE}/ai/recommendations`
        );
        setRecommendations(response.data.recommendations);
      } catch (error) {
        console.warn('AI recommendation service unavailable.', error);
      }
    };

    fetchInventory();
    fetchRecommendations();

    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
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
        password: 'admin',
        role: 'admin',
        createdAt: new Date().toISOString()
      };
      setUsers([defaultAdmin]);
      localStorage.setItem('users', JSON.stringify([defaultAdmin]));
    }
  }, []);

  const handlePathRequest = async (from: string, to: string, productId: string, quantity: number) => {
    try {
      const response = await axios.get<PathResult>(
        `${API_BASE}/inventory/path`,
        {
          params: { from, to, productId, quantity }
        }
      );
      setPathResult(response.data);
    } catch (error) {
      console.error('Unable to compute path', error);
    }
  };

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

  const handleAddProduct = async (name: string, barcode: string, initialStock: number, source: string) => {
    try {
      const response = await axios.post<InventoryResponse>(`${API_BASE}/products`, {
        name,
        barcode,
        initialStock,
        source
      });
      setInventory(response.data);
      if (user) {
        localStorage.setItem(`inventory-${user.id}`, JSON.stringify(response.data));
      }
      setStatusMessage(`Added new product: ${name}.`);
    } catch (error) {
      console.error('Unable to add product', error);
      setStatusMessage('Failed to add product.');
    }
  };

  const handleAddCustomer = async (name: string) => {
    try {
      const response = await axios.post<InventoryResponse>(`${API_BASE}/customers`, {
        name
      });
      setInventory(response.data);
      if (user) {
        localStorage.setItem(`inventory-${user.id}`, JSON.stringify(response.data));
      }
      setStatusMessage(`Added new customer: ${name}.`);
    } catch (error) {
      console.error('Unable to add customer', error);
      setStatusMessage('Failed to add customer.');
    }
  };

  const handleAddSource = async (name: string, location: string, leadTimeDays: number) => {
    try {
      const response = await axios.post<InventoryResponse>(`${API_BASE}/sources`, {
        name,
        location,
        leadTimeDays
      });
      setInventory(response.data);
      if (user) {
        localStorage.setItem(`inventory-${user.id}`, JSON.stringify(response.data));
      }
      setStatusMessage(`Added new source: ${name}.`);
    } catch (error) {
      console.error('Unable to add source', error);
      setStatusMessage('Failed to add source.');
    }
  };

  const handleRemoveProduct = async (productId: string) => {
    try {
      const response = await axios.delete<InventoryResponse>(`${API_BASE}/products/${productId}`);
      setInventory(response.data);
      if (user) {
        localStorage.setItem(`inventory-${user.id}`, JSON.stringify(response.data));
      }
      setStatusMessage(`Removed product ${productId}.`);
    } catch (error) {
      console.error('Unable to remove product', error);
      setStatusMessage('Failed to remove product.');
    }
  };

  const handleRemoveCustomer = async (customerId: string) => {
    try {
      const response = await axios.delete<InventoryResponse>(`${API_BASE}/customers/${customerId}`);
      setInventory(response.data);
      if (user) {
        localStorage.setItem(`inventory-${user.id}`, JSON.stringify(response.data));
      }
      setStatusMessage(`Removed customer ${customerId}.`);
    } catch (error) {
      console.error('Unable to remove customer', error);
      setStatusMessage('Failed to remove customer.');
    }
  };

  const handleRemoveSource = async (sourceId: string) => {
    try {
      const response = await axios.delete<InventoryResponse>(`${API_BASE}/sources/${sourceId}`);
      setInventory(response.data);
      if (user) {
        localStorage.setItem(`inventory-${user.id}`, JSON.stringify(response.data));
      }
      setStatusMessage(`Removed source ${sourceId}.`);
    } catch (error) {
      console.error('Unable to remove source', error);
      setStatusMessage('Failed to remove source.');
    }
  };

  const handleLogin = (username: string, password: string) => {
    const foundUser = users.find(u => u.username === username && u.password === password);
    if (foundUser) {
      setIsLoggedIn(true);
      setUser(foundUser);
      // Load user-specific inventory
      const userInventory = localStorage.getItem(`inventory-${foundUser.id}`);
      if (userInventory) {
        setInventory(JSON.parse(userInventory));
      } else {
        // If no inventory exists for this user, initialize with fresh data
        const freshInventory: InventoryResponse = {
          products: [],
          sources: [],
          bestCustomers: [],
          expiryAlerts: []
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

  const handleAddUser = (username: string, password: string, role: 'admin' | 'user') => {
    const newUser: User = {
      id: Date.now().toString(),
      username,
      password,
      role,
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    setStatusMessage(`User "${username}" added successfully.`);
  };

  const handleRegister = (username: string, password: string) => {
    const newUser: User = {
      id: Date.now().toString(),
      username,
      password,
      role: 'user', // New registrations are regular users by default
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));

    // Initialize fresh inventory for the new user
    const freshInventory: InventoryResponse = {
      products: [],
      sources: [],
      bestCustomers: [],
      expiryAlerts: []
    };

    // Save fresh inventory with user-specific key
    localStorage.setItem(`inventory-${newUser.id}`, JSON.stringify(freshInventory));

    // Set the user as logged in
    setIsLoggedIn(true);
    setUser(newUser);
    setInventory(freshInventory);
  };

  return (
    <>
      {!isLoggedIn ? (
        <Login 
          onLogin={handleLogin} 
          onRegister={handleRegister}
          existingUsers={users}
        />
      ) : (
        <div className="app-shell">
          <header>
            <div className="header-content">
              <div>
                <h1>AI Inventory Management</h1>
                <p>Stock, expiry, barcode scanning, supplier routing, offline mode, and AI-driven recommendations.</p>
              </div>
              <div className="user-info">
                <span>Welcome, {user?.username}! ({user?.role})</span>
                <button onClick={handleLogout} className="logout-button">
                  Logout
                </button>
              </div>
            </div>
          </header>

          <OfflineNotice offline={offline} />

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

          <section className="grid-layout">
            <AddProductForm onSubmit={handleAddProduct} />
            <AddCustomerForm onSubmit={handleAddCustomer} />
            <AddSourceForm onSubmit={handleAddSource} />
          </section>

          <section className="grid-layout">
            <RemoveProductForm
              products={cachedInventory?.products ?? []}
              onSubmit={handleRemoveProduct}
            />
            <RemoveCustomerForm
              customers={cachedInventory?.bestCustomers ?? []}
              onSubmit={handleRemoveCustomer}
            />
            <RemoveSourceForm
              sources={cachedInventory?.sources ?? []}
              products={cachedInventory?.products ?? []}
              onSubmit={handleRemoveSource}
            />
          </section>

          {pathResult ? (
            <section className="panel full-width">
              <h2>Recommended Route</h2>
              <p>{pathResult.summary}</p>
              <ol>
                {pathResult.route.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </section>
          ) : null}

          <section className="grid-layout">
            <BarcodeScanner onDetected={(code) => setBarcodeResult(code)} />
            <div className="panel">
              <h2>Barcode Result</h2>
              <p>{barcodeResult}</p>
            </div>
          </section>

          <section className="panel full-width">
            <h2>Expiry Alerts</h2>
            <ul>
              {cachedInventory?.expiryAlerts.map((item) => (
                <li key={item.productId}>
                  {item.productName}: expires in {item.daysUntilExpiry} days ({item.location})
                </li>
              ))}
            </ul>
          </section>

          <section className="panel full-width">
            <h2>AI Recommendations</h2>
            {recommendations.length ? (
              <ul>
                {recommendations.map((rec) => (
                  <li key={rec.id}>{rec.message}</li>
                ))}
              </ul>
            ) : (
              <p>No recommendations available yet.</p>
            )}
          </section>
        </div>
      )}
    </>
  );
}

export default App;
