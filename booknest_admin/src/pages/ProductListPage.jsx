
function ProductListPage() {
    const [products, setProducts] = useState([]);
    const [categoryNames, setCategoryNames] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [toastMessage, setToastMessage] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const location = useLocation();
   const navigate = useNavigate();
   useEffect(() => {
        if(Location.state?.toastMessage)
            setToastMessage(location.state.toastMessage);
            navigate(location.pathname, { replace: true });
    }, [location, navigate]);
    useEffect(() => {
        if(!toastMessage) return;
        const timer = setTimeout(() => {
            setToastMessage('');
        }, 3000);
        return () => clearTimeout(timer);
    }, [toastMessage]);
    userEffect(() => {
        const fetchData = async () => {
            try {
                const [productsResponse, categoryNamesResponse] = await Promise.all([
                    fetch('/api/products'),
                    fetch('/api/category-names')
                ]);
                const products = await productsResponse.json();
                const categoryNames = await categoryNamesResponse.json();
                setProducts(products);
                setCategoryNames(categoryNames);
                setLoading(false);
            } catch (error) {
                setError('Failed to fetch products');
                setLoading(false);
            }
        };
        fetchData();
    }, []);
    const handleDelete = async () => {
        if(!productToDelete) return;
        setIsDeleting(true);
        try {
            const response = await fetch(`/api/products/${productToDelete.id}`, {
                method: 'DELETE'
            });
            if (!response.ok) {
                throw new Error('Failed to delete product');
            }
            setProducts(products.filter(p => p.id !== productToDelete.id));
            setToastMessage('Product deleted successfully');
        } catch (error) {
            setError('Failed to delete product');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="product-list-page">
            {toastMessage && <div className="toast">{toastMessage}</div>}
            <div className="toolbar">
                <h1>Sản phẩm</h1>
                <button className='add-btn' data-testid="add-btn" onClick={() => navigate('/products/add')}>
                    Thêm sản phẩm
                </button>
            </div>
            {loading && <p>Loading...</p>}

            {error && <p>{error}</p>}
            
            {!loading && !error && (
                <ProductTable products={products} categoryNames={categoryNames} onDelete={handleDelete} />
            )}
        </div>
    )
}