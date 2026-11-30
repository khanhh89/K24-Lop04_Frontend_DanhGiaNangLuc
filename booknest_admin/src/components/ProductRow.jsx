import React from 'react';

export default function ProductRow({ product, categoryName, onEdit, onDelete }) {
  const formattedPrice = Number(product.price).toLocaleString('vi-VN') + ' ₫';

  return (
    <tr data-testid="product-row" className="product-row">
      <td className="col-name">
        <span className="mobile-label">Tên</span>
        <span className="val-text val-name">{product.name}</span>
      </td>
      <td className="col-sku">
        <span className="mobile-label">SKU</span>
        <span className="val-text">{product.sku}</span>
      </td>
      <td className="col-category">
        <span className="mobile-label">Danh mục</span>
        <span className="val-text">{categoryName || product.category}</span>
      </td>
      <td className="col-price">
        <span className="mobile-label">Giá</span>
        <span className="val-text">{formattedPrice}</span>
      </td>
      <td className="col-stock">
        <span className="mobile-label">Tồn kho</span>
        {product.stock === 0 ? (
          <span className="val-text out-of-stock">Hết sách</span>
        ) : (
          <span className="val-text">{product.stock}</span>
        )}
      </td>
      <td className="col-status">
        <span className="mobile-label">Trạng thái</span>
        <span
          data-testid="product-status"
          className={`product-status ${product.status === 'active' ? 'status-active' : 'status-inactive'}`}
        >
          {product.status === 'active' ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td className="col-actions">
        <span className="mobile-label">Thao tác</span>
        <div className="action-buttons">
          <button
            type="button"
            data-testid="edit-button"
            className="btn-edit"
            onClick={() => onEdit && onEdit(product)}
          >
            Sửa
          </button>
          <button
            type="button"
            data-testid="delete-button"
            className="btn-delete"
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
