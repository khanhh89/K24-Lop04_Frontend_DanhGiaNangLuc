import ProductRow from "./ProductRow";

export default function ProductTable({ products }) {
    const productTable = products.map((product) => ({
        ...product
    }));

    return (
        <div>
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>SKU</th>
                        <th>Category</th>
                        <th>Giá</th>
                        <th>Tồn kho</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {productTable.map((product) => (
                        <ProductRow key={product.id} product={product} categoryNames={categoryNames} onEdit={onEdit} onDelete={onDelete} />
                    ))}
                </tbody>
            </table>
        </div>
    )
}