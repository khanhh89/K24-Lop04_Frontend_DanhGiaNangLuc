
function ProductRow({ product }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  }

  return (
    <tr data-testid={`product-row`}>
      <td>{product.name}</td>
      <td>{product.sku}</td>
      <td>{categoryNames[product.category]}</td>
      <td>{formatPrice(product.price)}</td>
      <td>{product.stock === 0 ? 'Hết hàng' : 'Còn hàng'}</td>
      <td>
        <span className={product.status === 'active' ? 'status-active' : 'status-inactive'}>
          {product.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td>
        <button type="button" data-testid={`edit-btn-${product.id}`}>
          Sửa
        </button>
        <button type="button" data-testid={`delete-btn-${product.id}`}>
          Xóa
        </button>
      </td>
    </tr>
  );
};

export default ProductRow;