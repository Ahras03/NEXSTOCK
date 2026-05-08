import type { Product } from '../types';

type Props = {
  products: Product[];
};

export default function StorageDetailsPanel({ products }: Props) {
  return (
    <div className="panel">
      <h2>Storage Details</h2>
      {products.length === 0 ? (
        <p>No products in inventory.</p>
      ) : (
        <div className="storage-list">
          {products.map((product) => (
            <div key={product.id} className="storage-item">
              <h3>{product.name}</h3>
              <p><strong>Total Stock:</strong> {product.stock} units</p>
              
              {product.stockLocations && product.stockLocations.length > 0 ? (
                <div className="locations">
                  <h4>Storage Locations:</h4>
                  <table className="storage-table">
                    <thead>
                      <tr>
                        <th>Location</th>
                        <th>Quantity</th>
                        <th>Purchase Date</th>
                        <th>Expiry Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.stockLocations.map((location) => (
                        <tr key={location.id}>
                          <td>{location.location}</td>
                          <td>{location.quantity} units</td>
                          <td>{location.purchaseDate}</td>
                          <td>{location.expiryDate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="no-storage"><em>No storage locations assigned.</em></p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}