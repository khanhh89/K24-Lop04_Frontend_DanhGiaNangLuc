

export default function ProductFormPage() {
    const {id} = useParams();
    const isEditMode = Boolean(id);
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState({
        name: '',
        sku: '',
        category: '',
        price: '',
        stock: '',
        status: 'active'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const submitButtonText = isEditMode ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm';
    return (
        <div>
            <h1>Product Form</h1>
            {/* Product form content goes here */}
        </div>
    );
}