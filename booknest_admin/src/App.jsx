import React from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import sampleProducts from './data/sample';
import ProductTable from './components/ProductTable';

export default function App() {
  const navigate = useNavigate();

  return (
    <>
      <header className="header">
        <strong>BookNest Admin</strong>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route
            path="/products"
            element={
              <div>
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
                <ProductTable products={sampleProducts} />
              </div>
            }
          />
        </Routes>
      </main>
    </>
  );
}
