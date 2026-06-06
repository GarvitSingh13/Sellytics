'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Product } from '@/types';
import { Plus, Package, Pencil, Trash2, Search, Tag, Clock, Calculator, TrendingUp, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLoading } from '@/context/LoadingContext';
import { logEvent } from '@/lib/tracking';

const CATEGORIES = [
  'Electronics',
  'Clothing & Apparel',
  'Home & Garden',
  'Beauty & Personal Care',
  'Sports & Outdoors',
  'Toys & Games',
  'Books & Media',
  'Food & Beverages',
  'Automotive',
  'Other',
];

interface ProductModalProps {
  onClose: () => void;
  onSave: (product: Product) => void;
  onLimitReached: () => void;
  initial?: Product | null;
}

function ProductModal({ onClose, onSave, onLimitReached, initial }: ProductModalProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [category, setCategory] = useState(initial?.category ?? '');
  const [saving, setSaving] = useState(false);
  const { showLoading, hideLoading } = useLoading();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { toast.error('Product name required'); return; }
    setSaving(true);
    showLoading();

    const isEdit = !!initial;
    const url = isEdit ? `/api/products/${initial!.id}` : '/api/products';
    const method = isEdit ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, category }),
    });

    const data = await res.json();
    hideLoading();

    if (!res.ok) {
      setSaving(false);
      if (data.error === 'LIMIT_REACHED') {
        onClose();
        onLimitReached();
        return;
      }
      toast.error(data.error ?? data.message ?? 'Something went wrong');
      return;
    }

    toast.success(isEdit ? 'Product updated!' : 'Product added!');
    if (!isEdit) {
      logEvent('product_created', { category });
    }
    onSave(data);
    onClose();
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
          {initial ? 'Edit Product' : 'Add New Product'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
          {initial ? 'Update your product details.' : 'Track a new product in your portfolio.'}
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label className="label" htmlFor="product-name">Product Name *</label>
            <input
              id="product-name"
              className="input"
              placeholder="e.g. Wireless Earbuds"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div>
            <label className="label" htmlFor="product-category">Category</label>
            <select
              id="product-category"
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select a category…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              id="product-save"
              type="submit"
              className="btn-primary"
              disabled={saving}
            >
              {saving ? 'Saving…' : initial ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProductsClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [showModal, setShowModal] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();

  // Track Visits
  useEffect(() => {
    logEvent('page_visit', { page: 'products' });
  }, []);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.category ?? '').toLowerCase().includes(search.toLowerCase())
  );

  function openAdd() {
    if (products.length >= 5) {
      setShowPaywall(true);
      return;
    }
    setEditingProduct(null);
    setShowModal(true);
  }

  function openEdit(product: Product) {
    setEditingProduct(product);
    setShowModal(true);
  }

  function handleSaved(saved: Product) {
    setProducts((prev) => {
      const exists = prev.find((p) => p.id === saved.id);
      if (exists) return prev.map((p) => (p.id === saved.id ? saved : p));
      return [saved, ...prev];
    });
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    setDeletingId(null);
    if (!res.ok) {
      toast.error('Failed to delete product');
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    toast.success('Product deleted');
  }

  return (
    <div className="page-enter" style={{ padding: 32 }}>
      {/* Header row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 24,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: 200, maxWidth: 360 }}>
          <Search
            size={15}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            id="product-search"
            className="input"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 40 }}
          />
        </div>
        <button id="add-product-btn" className="btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Product count */}
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
        {filtered.length} product{filtered.length !== 1 ? 's' : ''}
        {search && ` matching "${search}"`}
      </p>

      {/* Product grid */}
      {filtered.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 18,
          }}
        >
          {filtered.map((product) => (
            <div
              key={product.id}
              className="glass-card"
              style={{ padding: 22 }}
            >
              {/* Category badge */}
              {product.category && (
                <div style={{ marginBottom: 14 }}>
                  <span className="badge badge-accent">
                    <Tag size={9} style={{ marginRight: 4 }} />
                    {product.category}
                  </span>
                </div>
              )}

              {/* Name */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: 'rgba(124,58,237,0.12)',
                    border: '1px solid rgba(124,58,237,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Package size={18} color="var(--accent-light)" />
                </div>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
                    {product.name}
                  </h3>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      color: 'var(--text-muted)',
                      fontSize: 12,
                    }}
                  >
                    <Clock size={11} />
                    {new Date(product.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  className="btn-secondary"
                  style={{ width: '100%', justifyContent: 'center', padding: '8px 12px', fontSize: 13, borderColor: 'rgba(168,85,247,0.3)', color: '#d8b4fe' }}
                  onClick={() => router.push(`/products/${product.id}`)}
                >
                  <TrendingUp size={13} /> View Performance
                </button>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  id={`analyze-product-${product.id}`}
                  className="btn-primary"
                  style={{ flex: 1, justifyContent: 'center', padding: '8px 12px', fontSize: 13 }}
                  onClick={() => router.push(`/calculator?product=${product.id}`)}
                >
                  <Calculator size={13} /> Analyze
                </button>
                <button
                  id={`edit-product-${product.id}`}
                  className="btn-secondary"
                  style={{ flex: 1, justifyContent: 'center', padding: '8px' }}
                  onClick={() => openEdit(product)}
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  id={`delete-product-${product.id}`}
                  className="btn-danger"
                  disabled={deletingId === product.id}
                  onClick={() => handleDelete(product.id)}
                >
                  <Trash2 size={14} />
                  {deletingId === product.id ? '…' : 'Delete'}
                </button>
              </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="glass-card"
          style={{
            padding: 64,
            textAlign: 'center',
            border: '1px dashed var(--border)',
          }}
        >
          <Package size={52} style={{ color: 'var(--text-muted)', marginBottom: 18, opacity: 0.5 }} />
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
            {search ? 'No products match your search' : 'No products yet'}
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
            {search
              ? 'Try a different search term.'
              : 'Add your first product to start tracking performance.'}
          </p>
          {!search && (
            <button className="btn-primary" onClick={openAdd}>
              <Plus size={16} /> Add First Product
            </button>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <ProductModal
          initial={editingProduct}
          onClose={() => setShowModal(false)}
          onSave={handleSaved}
          onLimitReached={() => setShowPaywall(true)}
        />
      )}

      {showPaywall && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 420, padding: 0, overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(to right, rgba(124,58,237,0.15), rgba(124,58,237,0.05))', padding: '32px 24px', textAlign: 'center', borderBottom: '1px solid rgba(124,58,237,0.1)' }}>
              <div style={{ display: 'inline-flex', padding: 14, borderRadius: '50%', background: 'rgba(124,58,237,0.2)', marginBottom: 16 }}>
                <Package size={28} color="var(--accent)" />
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Free plan limit reached</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.5 }}>
                You've reached the maximum limit of 5 products on the free plan. Upgrade to Pro for unlimited access.
              </p>
            </div>
            
            <div style={{ padding: '24px 32px' }}>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 0, listStyle: 'none', padding: 0, margin: '20px 0 28px' }}>
                {[
                  'Unlimited Products & Calculations', 
                  'Advanced Analytics & Insights', 
                  'CSV Data Exports capability'
                ].map((benefit, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: 'var(--text-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 20, height: 20, borderRadius: '50%', background: 'var(--success-bg)', color: 'var(--success)', flexShrink: 0 }}>
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <button className="btn-primary" style={{ width: '100%', padding: '12px', justifyContent: 'center', fontSize: 15 }} onClick={() => {
                  setShowPaywall(false);
                  router.push('/pricing');
                }}>
                  Upgrade to Pro
                </button>
                <button className="btn-secondary" style={{ width: '100%', padding: '12px', justifyContent: 'center', border: 'none', background: 'transparent' }} onClick={() => setShowPaywall(false)}>
                  Maybe Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
