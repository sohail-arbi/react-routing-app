import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { products as starterProducts } from '../../data/products';

export default function ProductDetail({ onAdd }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const [product, setProduct] = useState(starterProducts.find((p) => p.id === id) || null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        const snapshot = await getDoc(doc(db, 'products', id));
        if (!active) return;

        if (snapshot.exists()) {
          setProduct({ id: snapshot.id, ...snapshot.data() });
          setFeedback(null);
          console.log(`Firestore: loaded product ${id}.`);
        } else {
          const fallback = starterProducts.find((item) => item.id === id) || null;
          setProduct(fallback);
          setFeedback(
            fallback
              ? { type: 'success', message: 'Showing the existing product.' }
              : { type: 'error', message: 'Product not found.' },
          );
          console.log(`Firestore: product ${id} was not found.`);
        }
      } catch (error) {
        if (!active) return;
        const fallback = starterProducts.find((item) => item.id === id) || null;
        setProduct(fallback);
        setFeedback({
          type: 'error',
          message: fallback
            ? 'Could not reach Firestore. Showing the existing product.'
            : 'Could not load this product.',
        });
        console.error(`Firestore: failed to load product ${id}.`, error);
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (!product) {
    return (
      <div className="card">
        <h1>Product not found</h1>
        <Link to="/products" className="btn btn-primary">Back to Shop</Link>
      </div>
    );
  }

  return (
    <article className="card">
      {feedback && (
        <p className={`notice ${feedback.type}`} role="status" aria-live="polite">
          {feedback.message}
        </p>
      )}
      <span className="tag">{product.category}</span>
      <h1>{product.name}</h1>
      <p className="price">${product.price}</p>
      <p className="muted">{product.desc}</p>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={() => { onAdd(); setAdded(true); }}>
          {added ? 'Added to Bag' : 'Add to Bag'}
        </button>
        <button type="button" className="btn" onClick={() => navigate('/products')}>
          &larr; Back to Shop
        </button>
      </div>
    </article>
  );
}
