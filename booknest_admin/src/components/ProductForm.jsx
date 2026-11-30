import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

const initialForm = { name: '', sku: '', category: '', price: '', stock: '', status: 'active' };
function validate(values) {
  const nextErrors = {}; const name = values.name.trim();
  if (name.length < 3 || name.length > 100) nextErrors.name = 'Tên sản phẩm cần từ 3 đến 100 ký tự.';
  if (!/^[A-Z]{2}-\d{5}$/.test(values.sku)) nextErrors.sku = 'SKU có dạng AB-12345.';
  if (!values.category) nextErrors.category = 'Vui lòng chọn danh mục.';
  if (!(Number(values.price) > 0)) nextErrors.price = 'Giá phải lớn hơn 0.';
  if (!Number.isInteger(Number(values.stock)) || Number(values.stock) < 0 || values.stock === '') nextErrors.stock = 'Tồn kho là số nguyên không âm.';
  return nextErrors;
}
function Field({ label, name, type = 'text', error, ...inputProps }) {
  return <label className="form-field">{label}<input type={type} name={name} aria-invalid={Boolean(error)} {...inputProps} />{error && <span className="field-error" data-testid={`field-error-${name}`}>{error}</span>}</label>;
}

export default function ProductForm() {
  const { id } = useParams(); const isEdit = Boolean(id); const navigate = useNavigate();
  const [form, setForm] = useState(initialForm); const [categories, setCategories] = useState([]); const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true); const [notFound, setNotFound] = useState(false); const [saving, setSaving] = useState(false); const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadForm() {
      setLoading(true); setNotFound(false); setFormError('');
      try {
        const categoryRequest = api.get('/categories');
        const productRequest = isEdit ? api.get(`/products/${id}`) : Promise.resolve(null);
        const [categoryResponse, productResponse] = await Promise.all([categoryRequest, productRequest]);
        if (!active) return;
        setCategories(categoryResponse.data);
        if (productResponse) setForm({ ...productResponse.data, price: String(productResponse.data.price), stock: String(productResponse.data.stock) });
        else if (categoryResponse.data[0]) setForm((current) => ({ ...current, category: categoryResponse.data[0].id }));
      } catch (requestError) {
        if (!active) return;
        if (requestError.response?.status === 404) setNotFound(true);
        else setFormError(requestError.response?.data?.message ?? 'Không thể tải dữ liệu biểu mẫu.');
      } finally { if (active) setLoading(false); }
    }
    loadForm(); return () => { active = false; };
  }, [id, isEdit]);

  const changeField = (event) => {
    const { name, value } = event.target; const nextForm = { ...form, [name]: value };
    setForm(nextForm); if (errors[name]) setErrors(validate(nextForm));
  };
  const submit = async (event) => {
    event.preventDefault(); const nextErrors = validate(form); setErrors(nextErrors); setFormError('');
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const payload = { ...form, name: form.name.trim(), price: Number(form.price), stock: Number(form.stock) };
      if (isEdit) await api.put(`/products/${id}`, payload); else await api.post('/products', payload);
      navigate('/products', { state: { toast: isEdit ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm' } });
    } catch (requestError) {
      const serverData = requestError.response?.data;
      if (serverData?.field) setErrors((current) => ({ ...current, [serverData.field]: serverData.message }));
      else setFormError(serverData?.message ?? 'Không thể lưu sản phẩm.');
    } finally { setSaving(false); }
  };

  if (loading) return <div className="table-card loading" data-testid="loading"><div><div className="spinner" aria-hidden="true" /><p>Đang tải biểu mẫu...</p></div></div>;
  if (notFound) return <div className="error-state"><p>Không tìm thấy sản phẩm.</p><Link className="button button-primary" to="/products">Quay lại danh sách</Link></div>;
  if (formError && !categories.length) return <div className="error-state"><p>{formError}</p><Link className="button button-primary" to="/products">Quay lại danh sách</Link></div>;
  return <section aria-labelledby="form-heading"><h1 className="page-title" id="form-heading">{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1><p className="page-subtitle">Nhập các thông tin sản phẩm.</p><form className="form-card" data-testid="product-form" onSubmit={submit} noValidate><div className="form-grid"><Field label="Tên sản phẩm" name="name" value={form.name} error={errors.name} onChange={changeField} /><Field label="SKU" name="sku" value={form.sku} error={errors.sku} onChange={changeField} /><label className="form-field">Danh mục<select name="category" value={form.category} onChange={changeField} aria-invalid={Boolean(errors.category)}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>{errors.category && <span className="field-error" data-testid="field-error-category">{errors.category}</span>}</label><Field label="Giá" name="price" type="number" min="1" value={form.price} error={errors.price} onChange={changeField} /><Field label="Tồn kho" name="stock" type="number" min="0" step="1" value={form.stock} error={errors.stock} onChange={changeField} /><label className="form-field">Trạng thái<select name="status" value={form.status} onChange={changeField}><option value="active">Đang phát hành</option><option value="inactive">Ngừng phát hành</option></select></label></div>{formError && <p className="field-error">{formError}</p>}<div className="form-actions"><button className="button button-primary" data-testid="submit-button" type="submit" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu sản phẩm'}</button><Link className="button button-secondary" to="/products">Quay lại</Link></div></form></section>;
}
