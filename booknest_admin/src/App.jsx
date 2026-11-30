// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).

import sampleData from "./data/sample";
import ProductTable from "./components/ProductTable";

// Xoá đoạn return bên dưới khi bắt đầu làm bài.
export default function App() {
    return (
      <>
      <header className="header">
        <strong>Booknest Admin</strong>
      </header>
       <main className="container">
        <div className="toolbar">
          <h1>Sản phẩm</h1>
          <button className='add-btn' data-testid="add-btn">
            Thêm sản phẩm
          </button>
        </div>
    <ProductTable products={sampleData} />
    </main>
    </>
    );
}
