import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../../firebase';
import { products as starterProducts } from '../../data/products';

const categories = ['All', 'Audio', 'Keyboards', 'Workspace'];
const emptyForm = { category: '', name: '', price: '', desc: '' };

export default function Products({ onAdd }) {
  const [cat, setCat] = useState('All');
  const [products, setProducts] = useState(starterProducts);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const list = cat === 'All' ? products : products.filter((p) => p.category === cat);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady) return;

    async function loadProducts() {
      try {
        const snapshot = await getDocs(collection(db, 'products'));
        let loadedProducts;

        if (snapshot.empty) {
          await Promise.all(
            starterProducts.map((product) =>
              setDoc(doc(db, 'products', product.id), {
                category: product.category,
                name: product.name,
                price: product.price,
                desc: product.desc,
              }),
            ),
          );
          loadedProducts = starterProducts;
          console.log('Firestore: seeded the existing products collection.');
        } else {
          loadedProducts = snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          }));
          console.log(`Firestore: loaded ${loadedProducts.length} products.`);
        }

        setProducts(loadedProducts);
        setFeedback({ type: 'success', message: 'Products loaded from Firestore.' });
      } catch (error) {
        console.error('Firestore: failed to load products.', error);
        setProducts(starterProducts);
        setFeedback({
          type: 'error',
          message: 'Could not reach Firestore. Showing the existing products.',
        });
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, [authReady]);

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function handleEdit(product) {
    setEditingId(product.id);
    setForm({
      category: product.category,
      name: product.name,
      price: String(product.price),
      desc: product.desc,
    });
    setFeedback(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!user) {
      setFeedback({ type: 'error', message: 'Sign in to create or update products.' });
      return;
    }

    setBusy(true);
    setFeedback(null);

    const productData = {
      category: form.category.trim(),
      name: form.name.trim(),
      price: Number(form.price),
      desc: form.desc.trim(),
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), productData);
        setProducts((current) =>
          current.map((product) =>
            product.id === editingId ? { id: editingId, ...productData } : product,
          ),
        );
        console.log(`Firestore: updated product ${editingId}.`);
        setFeedback({ type: 'success', message: 'Product updated.' });
      } else {
        const document = await addDoc(collection(db, 'products'), productData);
        setProducts((current) => [...current, { id: document.id, ...productData }]);
        console.log(`Firestore: created product ${document.id}.`);
        setFeedback({ type: 'success', message: 'Product created.' });
      }
      resetForm();
    } catch (error) {
      console.error('Firestore: failed to save product.', error);
      setFeedback({ type: 'error', message: 'Could not save the product.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    if (!user) {
      setFeedback({ type: 'error', message: 'Sign in to delete products.' });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      await deleteDoc(doc(db, 'products', product.id));
      setProducts((current) => current.filter((item) => item.id !== product.id));
      console.log(`Firestore: deleted product ${product.id}.`);
      setFeedback({ type: 'success', message: 'Product deleted.' });
      if (editingId === product.id) resetForm();
    } catch (error) {
      console.error(`Firestore: failed to delete product ${product.id}.`, error);
      setFeedback({ type: 'error', message: 'Could not delete the product.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1>Shop Gear</h1>
      {authReady && !user && (
        <p className="notice error">Sign in to create, edit, or delete products.</p>
      )}
      <div className="card form-box">
        <h2>{editingId ? 'Edit Product' : 'Add Product'}</h2>
        <form onSubmit={handleSubmit} className="form">
          <input
            name="category"
            value={form.category}
            onChange={(event) => setForm({ ...form, category: event.target.value })}
            placeholder="Category"
            required
          />
          <input
            name="name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Product name"
            required
          />
          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(event) => setForm({ ...form, price: event.target.value })}
            placeholder="Price"
            required
          />
          <textarea
            name="desc"
            rows="3"
            value={form.desc}
            onChange={(event) => setForm({ ...form, desc: event.target.value })}
            placeholder="Description"
            required
          />
          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={busy || !user}>
              {busy ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
            </button>
            {editingId && (
              <button type="button" className="btn" onClick={resetForm} disabled={busy}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {feedback && (
        <p className={`notice ${feedback.type}`} role="status" aria-live="polite">
          {feedback.message}
        </p>
      )}

      <div className="row filters">
        {categories.map((c) => (
          <button key={c} type="button" className={cat === c ? 'btn btn-primary' : 'btn'} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      {loading && <p className="muted">Loading products...</p>}
      <div className="grid">
        {list.map((p) => (
          <article key={p.id} className="card">
            <span className="tag">{p.category}</span>
            <h3>{p.name}</h3>
            <p className="muted">{p.desc}</p>
            <div className="row between">
              <strong>${p.price}</strong>
              <div className="row">
                <Link to={`/products/${p.id}`} className="btn">Details</Link>
                <button type="button" className="btn btn-primary" onClick={onAdd}>Add</button>
                <button type="button" className="btn" onClick={() => handleEdit(p)} disabled={busy || !user}>Edit</button>
                <button type="button" className="btn" onClick={() => handleDelete(p)} disabled={busy || !user}>Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
