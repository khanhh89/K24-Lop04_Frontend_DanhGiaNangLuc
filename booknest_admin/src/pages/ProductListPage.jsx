import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';
import useProductSearch from '../hooks/useProductSearch';
import useDebounce from '../hooks/useDebounce';

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read search parameters from URL
  const urlQ = searchParams.get('q') || '';
  const urlCategory = searchParams.get('category') || '';
  const urlStatus = searchParams.get('status') || '';
  const rawPage = parseInt(searchParams.get('page') || '1', 10);
  const page = isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

  // Local state for search input to allow smooth typing
  const [searchInput, setSearchInput] = useState(urlQ);
  const debouncedSearch = useDebounce(searchInput, 500);

  // Categories list for filter dropdown and display mapping
  const [categories, setCategories] = useState([]);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // Toast and delete dialog
  const [toast, setToast] = useState(location.state?.toast || null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sync searchInput when urlQ changes (e.g. Back/Forward navigation)
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  // Sync debounced search to URL
  useEffect(() => {
    const trimmedDebounced = debouncedSearch.trim();
    if (trimmedDebounced !== urlQ.trim()) {
      const nextParams = {};
      if (trimmedDebounced) nextParams.q = trimmedDebounced;
      if (urlCategory) nextParams.category = urlCategory;
      if (urlStatus) nextParams.status = urlStatus;
      nextParams.page = 1;
      setSearchParams(nextParams);
    }
  }, [debouncedSearch, urlQ, urlCategory, urlStatus, setSearchParams]);

  // Fetch categories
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

  // Fetch products with custom hook
  const searchParamsObj = useMemo(
    () => ({
      q: urlQ,
      category: urlCategory,
      status: urlStatus,
      page,
      limit: 8,
    }),
    [urlQ, urlCategory, urlStatus, page]
  );

  const {
    data: products,
    total,
    loading,
    error,
    setData: setProducts,
    setTotal,
  } = useProductSearch(searchParamsObj, reloadTrigger);

  // Calculate total pages
  const totalPages = Math.max(1, Math.ceil(total / 8));

  // Handle edge case: if page > totalPages after data is fetched
  useEffect(() => {
    if (!loading && total > 0 && page > totalPages) {
      const nextParams = {};
      if (urlQ) nextParams.q = urlQ;
      if (urlCategory) nextParams.category = urlCategory;
      if (urlStatus) nextParams.status = urlStatus;
      nextParams.page = totalPages;
      setSearchParams(nextParams);
    }
  }, [loading, total, page, totalPages, urlQ, urlCategory, urlStatus, setSearchParams]);

  // Clear toast after 3s
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Handle category change
  const handleCategoryChange = (e) => {
    const newCat = e.target.value;
    const nextParams = {};
    if (searchInput.trim()) nextParams.q = searchInput.trim();
    if (newCat) nextParams.category = newCat;
    if (urlStatus) nextParams.status = urlStatus;
    nextParams.page = 1; // Reset to page 1
    setSearchParams(nextParams);
  };

  // Handle status change
  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    const nextParams = {};
    if (searchInput.trim()) nextParams.q = searchInput.trim();
    if (urlCategory) nextParams.category = urlCategory;
    if (newStatus) nextParams.status = newStatus;
    nextParams.page = 1; // Reset to page 1
    setSearchParams(nextParams);
  };

  // Pagination navigation
  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    const nextParams = {};
    if (urlQ) nextParams.q = urlQ;
    if (urlCategory) nextParams.category = urlCategory;
    if (urlStatus) nextParams.status = urlStatus;
    nextParams.page = newPage;
    setSearchParams(nextParams);
  };

  const handleRetry = () => {
    setReloadTrigger((prev) => prev + 1);
  };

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
      setTotal((prev) => Math.max(0, prev - 1));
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

      <div className="filter-bar">
        <input
          type="text"
          data-testid="search-input"
          className="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          data-testid="category-filter"
          className="filter-select"
          value={urlCategory}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          data-testid="status-filter"
          className="filter-select"
          value={urlStatus}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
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
            onClick={handleRetry}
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
        <>
          <ProductTable
            products={products}
            categories={categories}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
          />

          <div data-testid="pagination" className="pagination">
            <button
              type="button"
              data-testid="page-prev"
              className="pagination-btn"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
            >
              Trang trước
            </button>
            <span data-testid="page-current" className="page-current">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              data-testid="page-next"
              className="pagination-btn"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
            >
              Trang sau
            </button>
          </div>
        </>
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
