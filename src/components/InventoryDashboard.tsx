import type { InventoryResponse } from '../types';

type Props = {
  inventory: InventoryResponse | null;
};

export default function InventoryDashboard({ inventory }: Props) {
  if (!inventory) {
    return (
      <div className="panel">
        <h2>Inventory Overview</h2>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="panel">
      <h2>Inventory Overview</h2>
      <div className="stats">
        <div className="stat-card">
          <h3>{inventory.products.length}</h3>
          <p>Products</p>
        </div>
        <div className="stat-card">
          <h3>{inventory.sources.length}</h3>
          <p>Sources</p>
        </div>
        <div className="stat-card">
          <h3>{inventory.bestCustomers.length}</h3>
          <p>Customers</p>
        </div>
        <div className="stat-card">
          <h3>{inventory.products.reduce((sum, p) => sum + p.stock, 0)}</h3>
          <p>Total Stock Units</p>
        </div>
      </div>
    </div>
  );
}