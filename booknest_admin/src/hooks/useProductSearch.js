import { useState, useEffect } from 'react';
import axios from 'axios';
import api from '../api/axiosClient';

export default function useProductSearch(params, reloadTrigger = 0) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      const queryParams = {};
      if (params.q && typeof params.q === 'string' && params.q.trim()) {
        queryParams.q = params.q.trim();
      }
      if (params.category) {
        queryParams.category = params.category;
      }
      if (params.status) {
        queryParams.status = params.status;
      }
      queryParams.page = Number(params.page) || 1;
      queryParams.limit = Number(params.limit) || 8;

      try {
        const res = await api.get('/products', {
          params: queryParams,
          signal: controller.signal,
        });
        setData(res.data.data || []);
        setTotal(res.data.total || 0);
      } catch (err) {
        if (
          axios.isCancel(err) ||
          err.name === 'CanceledError' ||
          err.code === 'ERR_CANCELED' ||
          controller.signal.aborted
        ) {
          // Bỏ qua khi request bị huỷ bởi AbortController khi đổi tham số
          return;
        }
        const msg =
          err.response?.data?.message || err.message || 'Lỗi khi tải danh sách sản phẩm';
        setError(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [
    params.q,
    params.category,
    params.status,
    params.page,
    params.limit,
    reloadTrigger,
  ]);

  return { data, total, loading, error, setData, setTotal };
}
