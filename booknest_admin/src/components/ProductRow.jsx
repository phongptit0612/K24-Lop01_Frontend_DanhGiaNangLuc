import { Link } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';

const numberFormatter = new Intl.NumberFormat('vi-VN');

export default function ProductRow({ product, onDelete }) {
  const isActive = product.status === 'active';
  return (
    <tr data-testid="product-row">
      <td><span className="product-name">{product.name}</span></td>
      <td>{product.sku}</td>
      <td>{categoryNames[product.category] ?? product.category}</td>
      <td className="price">{numberFormatter.format(product.price)} đ</td>
      <td className={product.stock === 0 ? 'stock-out' : undefined}>{product.stock}</td>
      <td><span className={`status ${isActive ? 'status-active' : 'status-inactive'}`} data-testid="product-status">{isActive ? 'Đang phát hành' : 'Ngừng phát hành'}</span></td>
      <td><div className="actions"><Link className="button button-muted" data-testid="edit-button" to={`/products/${product.id}/edit`}>Sửa</Link><button className="button button-muted button-danger" data-testid="delete-button" type="button" onClick={() => onDelete(product)}>Xóa</button></div></td>
    </tr>
  );
}
