import React, { useEffect, useState } from "react";
import api from "../api";
import ProductCard from "../components/ProductCard";

function readCart() {
  try { return JSON.parse(localStorage.getItem("cart") || "[]"); } catch { return []; }
}
function saveCart(c) { localStorage.setItem("cart", JSON.stringify(c)); window.dispatchEvent(new Event("storage")); }

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ name: '', price: '', description: '', image: '' });
  const [adding, setAdding] = useState(false);

  // fetch once + then poll every 5s for real-time-ish updates
  useEffect(() => {
    let mounted = true;
    const fetchProducts = async () => {
      try {
        const res = await api.get("/products");
        if (mounted) setProducts(res.data || []);
      } catch (err) {
        // fallback sample if backend unreachable
        if (mounted) setProducts([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchProducts();
    const id = setInterval(fetchProducts, 5000);
    return () => { mounted = false; clearInterval(id); };
  }, []);

  const addToCart = (product) => {
    const cart = readCart();
    const idx = cart.findIndex(c=>c._id===product._id);
    if (idx>=0) cart[idx].quantity = (cart[idx].quantity||1)+1;
    else cart.push({...product, quantity:1});
    saveCart(cart);
    alert("Added to cart");
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
  const res = await api.post('/products', form);
      setProducts(p => [...p, res.data]);
        setForm({ name: '', price: '', description: '', image: '' });
      alert('Product added!');
    } catch (err) {
      alert('Failed to add product');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="container-main">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Products</h2>
        <small className="text-muted">Updated every 5s</small>
      </div>

      {/* Add Product Form */}
      <form className="mb-4 p-3 border rounded" onSubmit={handleAddProduct} style={{maxWidth:400}}>
        <h5>Add Product</h5>
        <input className="form-control mb-2" name="name" value={form.name} onChange={handleFormChange} placeholder="Name" required />
        <input className="form-control mb-2" name="price" value={form.price} onChange={handleFormChange} placeholder="Price" type="number" required />
        <input className="form-control mb-2" name="description" value={form.description} onChange={handleFormChange} placeholder="Description" />
          <input className="form-control mb-2" name="image" value={form.image} onChange={handleFormChange} placeholder="Image URL (optional)" />
        <button className="btn btn-primary" type="submit" disabled={adding}>{adding ? 'Adding...' : 'Add Product'}</button>
      </form>

      {loading ? <div className="text-center py-5">Loading…</div> : null}

      <div className="row g-3">
        {products.length ? products.map(p => (
          <div className="col-sm-6 col-md-4 col-lg-3" key={p._id}>
            <ProductCard product={p} onAdd={addToCart} />
          </div>
        )) : !loading && <div className="p-4 text-muted">No products found.</div>}
      </div>
    </div>
  );
}
