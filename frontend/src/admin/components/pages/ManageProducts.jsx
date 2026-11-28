import { useState, useEffect } from 'react';
import api from '../../../services/api';

function ManageProducts() {
   const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    setFormData({
        ...formData,
        [name]:
            type === 'checkbox'
                ? checked
                : type === 'file'
                    ? files[0]
                    : value,
    });
};

const handleSaveProduct = async (e) => {
    e.preventDefault();

    try {
        setSaving(true);

        const data = new FormData();

        data.append('name', formData.name);
        data.append('description', formData.description);
        data.append('price', formData.price);
        data.append('category_id', formData.category_id);
        data.append('is_available', formData.is_available ? 1 : 0);

        if (formData.image) {
            data.append('image', formData.image);
        }

        if (editingProductId) {
            // Update Product
            data.append('_method', 'PUT');

            await api.post(`/products/${editingProductId}`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            alert('Product updated successfully!');
        } else {
            // Add Product
            await api.post('/products', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            alert('Product added successfully!');
        }

        setFormData({
            name: '',
            description: '',
            price: '',
            category_id: '',
            is_available: true,
            image: null,
        });

        setEditingProductID(null);
        setShowForm(false);

        await fetchProducts();

    } catch (err) {
        console.error(
            'Save Product Error:',
            err.response?.data || err.message
        );

        alert(
            err.response?.data?.message ||
            'Failed to save product.'
        );

    } finally {
        setSaving(false);
    }
};
const handleEDITProduct=(product)=>{
    setFormData({
        name:product.name,
        description:product.description ||'',
        price:product.price,
        category_id:product.category_id,
        is_available:Boolean(product.is_available),
        image:null,
    });
    setEditingProductID(product.id);
    setShowForm(true);
};
const handleDeleteProduct=async (productId)=>{
    const confirmed=window.confirm('Are You sure want to delete this product?');
    if(!confirmed){
        return;
    }
    try{
        await api.delete(`/products/${productId}`);
        alert('Product deleted successfully!');
        await fetchProducts();
    } catch(err){
      console.error('Delete Product Error:',err.response?.data||err.message);
      alert (err.response?.data?.message  || 'Failed to delete product>');
    }
};
    const [products, setProducts] = useState([]);
    const [categories,setCategories]=useState([]);
    const [editingProductId,setEditingProductID]=useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(''); 
    const [showForm,setShowForm]=useState(false);
    const [saving,setSaving]=useState(false);
    const [formData,setFormData]=useState({
        name:'',
        description:'',
        price:'',
        category_id:'',
        is_available:true,
        image:null,
    });

    const fetchProducts = async () => {
        try {
            const [productsResponse,categoriesResponse] = await Promise.all([
              api.get('/products'),
              api.get('/categories'),
            ]) ;

            setProducts(productsResponse.data);
            setCategories(categoriesResponse.data);
        } catch (err) {
            console.error('Products Error:', err);
            setError('Failed to load products.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    if (loading) {
        return <p>Loading products...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }
    
return (
    <div className="manage-products">

        <div className="products-header">
            <div>
                <h1>Manage Products</h1>
                <p>Manage all products in your coffee shop.</p>
            </div>

            <button className="add-product-button" onClick={()=>setShowForm(true)}>
                + Add Product
            </button>
        </div>
        {showForm && (
       <div className="product-form-container">
        <h2>{editingProductId ?'Edit Product':'Add New Product'}</h2>
        <form onSubmit={handleSaveProduct}>
            <div className="form-group">
                <label>Product Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleInputChange} required />
            </div>
            <div className="form-group">
                <label>Description</label>
                <textarea name="description" value={formData.description} onChange={handleInputChange} />
            </div>
            <div className="form-group">
                <label>Price</label>
                <input type="number" name="price" value={formData.price} onChange={handleInputChange} min="0" step="0.01" required />
            </div>
            <div className="form-group">
                <label>Category</label>
                <select name="category_id" value={formData.category_id} onChange={handleInputChange} required >
                    <option value="">Select Category</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>
            </div>
            <div className="form-group">
                <label>Product Image</label>
                <input type="file" name="image" accept="image/*" onChange={handleInputChange} />
            </div>
            <div className="form-group">
                <label>
                    <input type="checkbox" name="is_available" checked={formData.is_available} onChange={handleInputChange} />
                    {' '}Available
                </label>
            </div>
            <div className="form-buttons">
                <button type="submit" disabled={saving}>
                    {saving ? 'Saving...' : editingProductId?'Update Product':'Save Product'}
                </button>
                <button type="button" onClick={() => {setShowForm(false);
                    setEditingProductID(null);
                    setFormData({
                        name:'',
                        description:'',
                        price:'',
                        category_id:'',
                        is_available:true,
                        image:null,
                    });
                 }} >
                    Cancel
                </button>
            </div>
        </form>
     </div>
      )}
        <div className="products-table-container">

            <table className="products-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Image</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Availability</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {products.map((product) => (
                        <tr key={product.id}>
                            <td>{product.id}</td>

                            <td>
                                {product.image_url ? (
                                    <img
                                        src={product.image_url}
                                        alt={product.name}
                                        className="product-image"
                                    />
                                ) : (
                                    <span className="no-image">No Image</span>
                                )}
                            </td>

                            <td className="product-name">
                                {product.name}
                            </td>

                            <td>
                                {product.category?.name || 'No Category'}
                            </td>

                            <td className="product-price">
                                {Number(product.price).toFixed(2)}
                            </td>

                            <td>
                                <span className={`availability ${
                                    product.is_available ? 'available' : 'unavailable'
                                }`}>
                                    {product.is_available ? 'Available' : 'Unavailable'}
                                </span>
                            </td>
                            <td>
                                <button className="edit-button" onClick={()=> handleEDITProduct(product)}>Edit</button>
                                <button className="delete-button" onClick={()=> handleDeleteProduct(product.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

        </div>
    </div>
 );
}

export default ManageProducts;