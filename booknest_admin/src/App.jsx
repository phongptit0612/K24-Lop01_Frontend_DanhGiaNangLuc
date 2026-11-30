import { Link, Navigate, Route, Routes } from 'react-router-dom';
import ProductForm from './components/ProductForm.jsx';
import ProductListPage from './pages/ProductListPage.jsx';

function PageHeader() {
  return (
    <header className="site-header">
      <div className="page-shell header-inner">
        <Link className="brand" to="/products">BookNest Admin</Link>
        <Link className="button button-primary" data-testid="add-button" to="/products/new">Thêm sản phẩm</Link>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <div className="app">
      <PageHeader />
      <main className="page-shell page-content">
        <Routes>
          <Route path="/products" element={<ProductListPage />} />
          <Route path="/products/new" element={<ProductForm />} />
          <Route path="/products/:id/edit" element={<ProductForm />} />
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </main>
    </div>
  );
}
