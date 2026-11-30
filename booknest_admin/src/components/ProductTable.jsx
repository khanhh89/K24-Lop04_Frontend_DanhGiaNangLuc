import React from 'react';
import ProductRow from './ProductRow';
import { categoryNames as defaultCategoryNames } from '../data/sample';

export default function ProductTable({
  products = [],
  categoryMap,
  categories,
  onEdit,
  onDelete,
}) {
  const getCatName = (catId) => {
    if (!catId) return '';
    if (categoryMap && categoryMap[catId]) return categoryMap[catId];
    if (categories && Array.isArray(categories)) {
      const found = categories.find((c) => c.id === catId);
      if (found) return found.name;
    }
    if (defaultCategoryNames && defaultCategoryNames[catId]) {
      return defaultCategoryNames[catId];
    }
    return catId;
  };

  return (
    <div className="table-responsive">
      <table data-testid="product-table" className="product-table">
        <thead>
          <tr>
            <th>Tên</th>
            <th>SKU</th>
            <th>Danh mục</th>
            <th>Giá</th>
            <th>Tồn kho</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              categoryName={getCatName(product.category)}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
