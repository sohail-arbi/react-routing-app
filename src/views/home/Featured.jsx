import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { products as starterProducts } from '../../data/products';

export default function Featured() {
  const [products, setProducts] = useState(starterProducts.slice(0, 2));
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const snapshot = await getDocs(collection(db, 'products'));
        const loadedProducts = snapshot.empty
          ? starterProducts
          : snapshot.docs.map((document) => ({
              id: document.id,
              ...document.data(),
            }));
        setProducts(loadedProducts.slice(0, 2));
        setFeedback(null);
        console.log('Firestore: loaded featured products.');
      } catch (error) {
        setProducts(starterProducts.slice(0, 2));
        setFeedback({
          type: 'error',
          message: 'Could not reach Firestore. Showing the existing featured products.',
        });
        console.error('Firestore: failed to load featured products.', error);
      }
    }

    loadFeatured();
  }, []);

  return (
    <section className="section">
      <h2>Featured Products</h2>
      {feedback && (
        <p className={`notice ${feedback.type}`} role="status" aria-live="polite">
          {feedback.message}
        </p>
      )}
      <div className="grid">
        {products.slice(0, 2).map((p) => (
          <article key={p.id} className="card">
            <span className="tag">{p.category}</span>
            <h3>{p.name}</h3>
            <p className="muted">{p.desc}</p>
            <div className="row between">
              <strong>${p.price}</strong>
              <Link to={`/products/${p.id}`} className="btn">View</Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
