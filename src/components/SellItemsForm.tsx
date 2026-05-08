import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Product, CustomerProfit } from '../types';

type Props = {
  products: Product[];
  customers: CustomerProfit[];
  onSubmit: (productId: string, customerId: string, quantity: number, storageLocationId: string) => void;
};

export default function SellItemsForm({ products, customers, onSubmit }: Props) {
  const [productId, setProductId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [storageLocationId, setStorageLocationId] = useState('');

  const selectedProduct = products.find(p => p.id === productId);
  const selectedLocation = selectedProduct?.stockLocations?.find(loc => loc.id === storageLocationId);
  const maxQuantity = selectedLocation ? selectedLocation.quantity : 0;

  const handleProductChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setProductId(event.target.value);
    setStorageLocationId(''); // Reset storage location when product changes
    setQuantity(1);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!productId || !customerId || quantity <= 0 || quantity > maxQuantity || !storageLocationId) {
      return;
    }
    onSubmit(productId, customerId, quantity, storageLocationId);
  };

  return (
    <div className="panel">
      <h2>Sell Items</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Product
          <select value={productId} onChange={handleProductChange}>
            <option value="">Select product</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} (Total Stock: {product.stock})
              </option>
            ))}
          </select>
        </label>

        {selectedProduct && selectedProduct.stockLocations && selectedProduct.stockLocations.length > 0 && (
          <label>
            Storage Location
            <select value={storageLocationId} onChange={(event) => setStorageLocationId(event.target.value)}>
              <option value="">Select storage location</option>
              {selectedProduct.stockLocations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.location} (Available: {location.quantity} units)
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          Customer
          <select value={customerId} onChange={(event) => setCustomerId(event.target.value)}>
            <option value="">Select customer</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Quantity
          <input
            type="number"
            min="1"
            max={maxQuantity}
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
          />
          {selectedLocation && (
            <small>Available at {selectedLocation.location}: {maxQuantity} units</small>
          )}
        </label>

        <button type="submit" disabled={!productId || !customerId || quantity <= 0 || quantity > maxQuantity || !storageLocationId}>
          Sell Items
        </button>
      </form>
    </div>
  );
}