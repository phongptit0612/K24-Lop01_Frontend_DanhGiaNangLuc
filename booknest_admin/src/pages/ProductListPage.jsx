import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ProductTable from '../components/ProductTable.jsx';

export default function ProductListPage() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(location.state?.toast ?? '');

  const loadProducts = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await api.get('/products', { params: { page: 1, limit: 8 } });
      setProducts(response.data.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Không thể tải danh sách sản phẩm.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadProducts(); }, [loadProducts]);
  useEffect(() => { if (!toast) return undefined; const timer = window.setTimeout(() => setToast(''), 3000); return () => window.clearTimeout(timer); }, [toast]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/products/${productToDelete.id}`);
      setProducts((current) => current.filter((product) => product.id !== productToDelete.id));
      setToast('Đã xóa sản phẩm');
      setProductToDelete(null);
    } catch (requestError) {
      setToast(requestError.response?.data?.message ?? 'Không thể xóa sản phẩm.');
    } finally { setDeleting(false); }
  };

  return (
    <section aria-labelledby="products-heading">
      <h1 className="page-title" id="products-heading">Danh sách sản phẩm</h1>
      <p className="page-subtitle">Quản lý thông tin sản phẩm của BookNest.</p>
      {toast && <div className="toast" data-testid="toast" role="status">{toast}</div>}
      {loading && <div className="table-card loading" data-testid="loading"><div><div className="spinner" aria-hidden="true" /><p>Đang tải danh sách sản phẩm...</p></div></div>}
      {!loading && error && <div className="error-state" data-testid="error-message"><div><p>{error}</p><button className="button button-primary" data-testid="retry-button" type="button" onClick={loadProducts}>Thử lại</button></div></div>}
      {!loading && !error && products.length === 0 && <div className="table-card empty-state" data-testid="empty-state">Chưa có sản phẩm nào.</div>}
      {!loading && !error && products.length > 0 && <ProductTable products={products} onDelete={setProductToDelete} />}
      <ConfirmDialog product={productToDelete} busy={deleting} onCancel={() => setProductToDelete(null)} onConfirm={confirmDelete} />
    </section>
  );
}
