export default function ConfirmDialog({ product, busy, onCancel, onConfirm }) {
  if (!product) return null;
  return (
    <div className="dialog-backdrop" role="presentation">
      <section className="confirm-dialog" data-testid="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title">Xóa sản phẩm?</h2>
        <p>Bạn có chắc muốn xóa “{product.name}” không?</p>
        <div className="form-actions"><button className="button button-secondary" type="button" onClick={onCancel} disabled={busy}>Hủy</button><button className="button button-danger-solid" data-testid="confirm-yes" type="button" onClick={onConfirm} disabled={busy}>{busy ? 'Đang xóa...' : 'Đồng ý'}</button></div>
      </section>
    </div>
  );
}
