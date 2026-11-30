import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axiosClient';

export default function ProductFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '',
    status: 'active',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEditMode);
  const [fetchError, setFetchError] = useState(null);

  // Load categories
  useEffect(() => {
    let isMounted = true;
    api
      .get('/categories')
      .then((res) => {
        if (isMounted) {
          setCategories(res.data);
        }
      })
      .catch((err) => {
        console.error('Lỗi tải danh mục:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // If edit mode, load product details
  useEffect(() => {
    if (!isEditMode) return;
    let isMounted = true;
    setLoading(true);
    setFetchError(null);

    api
      .get(`/products/${id}`)
      .then((res) => {
        if (isMounted) {
          const p = res.data;
          setForm({
            name: p.name ?? '',
            sku: p.sku ?? '',
            category: p.category ?? '',
            price: p.price ?? '',
            stock: p.stock ?? '',
            status: p.status ?? 'active',
          });
        }
      })
      .catch((err) => {
        if (isMounted) {
          if (err.response?.status === 404) {
            setFetchError('Không tìm thấy sản phẩm');
          } else {
            setFetchError(err.response?.data?.message || err.message || 'Lỗi khi tải thông tin sản phẩm');
          }
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for changed field
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const validate = () => {
    const newErrors = {};

    // name: bắt buộc, 3 đến 100 ký tự sau khi bỏ khoảng trắng đầu/cuối
    const trimmedName = typeof form.name === 'string' ? form.name.trim() : '';
    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
      newErrors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
    }

    // sku: bắt buộc, đúng dạng AB-12345
    const SKU_RE = /^[A-Z]{2}-\d{5}$/;
    const trimmedSku = typeof form.sku === 'string' ? form.sku.trim() : '';
    if (!trimmedSku || !SKU_RE.test(trimmedSku)) {
      newErrors.sku = 'SKU có dạng AB-12345 (2 chữ cái in hoa, gạch nối, 5 số)';
    }

    // category: bắt buộc chọn
    if (!form.category) {
      newErrors.category = 'Vui lòng chọn danh mục';
    }

    // price: số lớn hơn 0
    const priceNum = Number(form.price);
    if (form.price === '' || form.price === null || isNaN(priceNum) || priceNum <= 0) {
      newErrors.price = 'Giá phải là số lớn hơn 0';
    }

    // stock: số nguyên không âm
    const stockNum = Number(form.stock);
    if (
      form.stock === '' ||
      form.stock === null ||
      isNaN(stockNum) ||
      !Number.isInteger(stockNum) ||
      stockNum < 0
    ) {
      newErrors.stock = 'Tồn kho phải là số nguyên không âm';
    }

    // status: active hoặc inactive
    if (!['active', 'inactive'].includes(form.status)) {
      newErrors.status = 'Trạng thái không hợp lệ';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEditMode) {
        await api.put(`/products/${id}`, payload);
        navigate('/products', {
          state: { toast: 'Đã cập nhật sản phẩm' },
        });
      } else {
        await api.post('/products', payload);
        navigate('/products', {
          state: { toast: 'Đã thêm sản phẩm' },
        });
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setErrors((prev) => ({
          ...prev,
          sku: err.response.data?.message || 'SKU đã tồn tại',
        }));
      } else if (err.response?.status === 400 && err.response.data?.field) {
        setErrors((prev) => ({
          ...prev,
          [err.response.data.field]: err.response.data.message,
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          general: err.response?.data?.message || err.message || 'Lỗi lưu sản phẩm',
        }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div data-testid="loading" className="loading-box">
          <p className="loading-text">Đang tải thông tin sản phẩm...</p>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="container">
        <div data-testid="error-message" className="error-box">
          <p className="error-text">{fetchError}</p>
          <Link to="/products" className="btn-secondary">
            Quay lại danh sách
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>{isEditMode ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <Link to="/products" className="btn-secondary">
          Quay lại danh sách
        </Link>
      </div>

      <div className="form-card">
        <form data-testid="product-form" onSubmit={handleSubmit}>
          {errors.general && (
            <div data-testid="error-message" className="error-box" style={{ padding: '12px', marginBottom: '16px' }}>
              <p className="error-text">{errors.general}</p>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="name">Tên sản phẩm</label>
            <input
              id="name"
              name="name"
              type="text"
              className="form-input"
              value={form.name}
              onChange={handleChange}
              placeholder="Nhập tên sản phẩm"
            />
            {errors.name && (
              <p data-testid="field-error-name" className="field-error">
                {errors.name}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="sku">SKU</label>
            <input
              id="sku"
              name="sku"
              type="text"
              className="form-input"
              value={form.sku}
              onChange={handleChange}
              placeholder="VD: AB-12345"
            />
            {errors.sku && (
              <p data-testid="field-error-sku" className="field-error">
                {errors.sku}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="category">Danh mục</label>
            <select
              id="category"
              name="category"
              className="form-select"
              value={form.category}
              onChange={handleChange}
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <p data-testid="field-error-category" className="field-error">
                {errors.category}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="price">Giá</label>
            <input
              id="price"
              name="price"
              type="number"
              className="form-input"
              value={form.price}
              onChange={handleChange}
              placeholder="VD: 100000"
            />
            {errors.price && (
              <p data-testid="field-error-price" className="field-error">
                {errors.price}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="stock">Tồn kho</label>
            <input
              id="stock"
              name="stock"
              type="number"
              className="form-input"
              value={form.stock}
              onChange={handleChange}
              placeholder="VD: 10"
            />
            {errors.stock && (
              <p data-testid="field-error-stock" className="field-error">
                {errors.stock}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="status">Trạng thái</label>
            <select
              id="status"
              name="status"
              className="form-select"
              value={form.status}
              onChange={handleChange}
            >
              <option value="active">Đang phát hành</option>
              <option value="inactive">Ngừng phát hành</option>
            </select>
            {errors.status && (
              <p data-testid="field-error-status" className="field-error">
                {errors.status}
              </p>
            )}
          </div>

          <div className="form-actions">
            <button
              type="submit"
              data-testid="submit-button"
              className="btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Đang lưu...' : 'Lưu sản phẩm'}
            </button>
            <Link to="/products" className="btn-secondary">
              Huỷ
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
