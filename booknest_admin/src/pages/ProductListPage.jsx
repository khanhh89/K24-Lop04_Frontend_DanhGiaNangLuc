import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(location.state?.toast || null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Clear toast after 3s
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Load categories for name mapping
  useEffect(() => {
    let isMounted = true;
    api
      .get('/categories')
      .then((res) => {
        if (isMounted) setCategories(res.data);
      })
      .catch((err) => console.error('Lỗi tải danh mục:', err));
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/products', {
        params: { page: 1, limit: 8 },
      });
      setProducts(res.data.data || []);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Lỗi khi tải danh sách sản phẩm';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleEdit = (product) => {
    navigate(`/products/${product.id}/edit`);
  };

  const handleDeleteClick = (product) => {
    setDeletingProduct(product);
  };

  const handleCancelDelete = () => {
    setDeletingProduct(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct || isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete(`/products/${deletingProduct.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      setToast('Đã xoá sản phẩm');
      setDeletingProduct(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi xoá sản phẩm');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="product-list-page">
      {toast && (
        <div data-testid="toast" className="toast">
          {toast}
        </div>
      )}

      <div className="toolbar">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="add-btn"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading && (
        <div data-testid="loading" className="loading-box">
          <p className="loading-text">Đang tải danh sách sản phẩm...</p>
        </div>
      )}

      {!loading && error && (
        <div data-testid="error-message" className="error-box">
          <p className="error-text">{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn-retry"
            onClick={fetchProducts}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div data-testid="empty-state" className="empty-box">
          <p className="empty-text">Không có sản phẩm nào</p>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categories={categories}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      )}

      {deletingProduct && (
        <div className="dialog-overlay">
          <div data-testid="confirm-dialog" className="dialog-box">
            <h3 className="dialog-title">Xác nhận xoá</h3>
            <p className="dialog-desc">
              Bạn có chắc chắn muốn xoá sản phẩm "
              <strong>{deletingProduct.name}</strong>" (SKU: {deletingProduct.sku}) không?
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                data-testid="confirm-no"
                className="btn-confirm-no"
                onClick={handleCancelDelete}
                disabled={isDeleting}
              >
                Huỷ
              </button>
              <button
                type="button"
                data-testid="confirm-yes"
                className="btn-confirm-yes"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Đang xoá...' : 'Đồng ý'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
