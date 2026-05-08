import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Product, Source } from '../types';

type Props = {
  products: Product[];
  sources: Source[];
  onSubmit: (productId: string, sourceId: string, quantity: number, storageLocation: string) => void;
};

export default function AddStockForm({ products, sources, onSubmit }: Props) {
  const [productId, setProductId] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [storageLocation, setStorageLocation] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!productId || !sourceId || quantity <= 0 || !storageLocation.trim()) {
      return;
    }
    onSubmit(productId, sourceId, quantity, storageLocation.trim());
  };

  return (
    <div className="panel">
      <h2>Add Stock</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Product
          <select value={productId} onChange={(event) => setProductId(event.target.value)}>
            <option value="">Select product</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Source
          <select value={sourceId} onChange={(event) => setSourceId(event.target.value)}>
            <option value="">Select source</option>
            {sources.map((source) => (
              <option key={source.id} value={source.id}>
                {source.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Storage Location
          <input
            type="text"
            value={storageLocation}
            onChange={(event) => setStorageLocation(event.target.value)}
            placeholder="e.g., Warehouse A - Shelf 1"
            required
          />
        </label>

        <label>
          Quantity
          <input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} />
        </label>

        <button type="submit">Add Stock</button>
      </form>
    </div>
  );
}