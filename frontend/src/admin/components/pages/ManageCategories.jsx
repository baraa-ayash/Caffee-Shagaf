import { useState, useEffect } from 'react';
import api from '../../../services/api';

function ManageCategories() {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingCategoryId, setEditingCategoryId] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        is_available: true,
    });

    // Fetch Categories and Products
    const fetchCategories = async () => {
        try {
            setError('');

            const [categoriesResponse, productsResponse] =
                await Promise.all([
                    api.get('/categories'),
                    api.get('/products'),
                ]);

            setCategories(categoriesResponse.data);
            setProducts(productsResponse.data);

        } catch (err) {
            console.error('Categories Error:', err);
            setError('Failed to load categories.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // Handle Input Changes
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    // Open Add Form
    const handleOpenAddForm = () => {
        setFormData({
            name: '',
            is_available: true,
        });

        setEditingCategoryId(null);
        setShowForm(true);
    };

    // Open Edit Form
    const handleEditCategory = (category) => {
        setFormData({
            name: category.name,
            is_available: Boolean(category.is_available),
        });

        setEditingCategoryId(category.id);
        setShowForm(true);
    };

    // Add or Update Category
    const handleSaveCategory = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);

            const categoryData = {
                name: formData.name,
                is_available: formData.is_available,
            };

            if (editingCategoryId) {
                await api.put(
                    `/categories/${editingCategoryId}`,
                    categoryData
                );

                alert('Category updated successfully!');

            } else {
                await api.post('/categories', categoryData);

                alert('Category added successfully!');
            }

            setFormData({
                name: '',
                is_available: true,
            });

            setEditingCategoryId(null);
            setShowForm(false);

            await fetchCategories();

        } catch (err) {
            console.error(
                'Save Category Error:',
                err.response?.data || err.message
            );

            alert(
                err.response?.data?.message ||
                'Failed to save category.'
            );

        } finally {
            setSaving(false);
        }
    };

    // Delete Category
    const handleDeleteCategory = async (categoryId) => {
        const hasProducts = products.some(
            (product) => product.category_id === categoryId
        );

        if (hasProducts) {
            alert(
                'Cannot delete this category because it contains products. Move or delete its products first.'
            );
            return;
        }

        const confirmed = window.confirm(
            'Are you sure you want to delete this category?'
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/categories/${categoryId}`);

            alert('Category deleted successfully!');

            await fetchCategories();

        } catch (err) {
            console.error(
                'Delete Category Error:',
                err.response?.data || err.message
            );

            alert(
                err.response?.data?.message ||
                'Failed to delete category.'
            );
        }
    };

    // Cancel Form
    const handleCancel = () => {
        setShowForm(false);
        setEditingCategoryId(null);

        setFormData({
            name: '',
            is_available: true,
        });
    };

    if (loading) {
        return <p>Loading categories...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    return (
        <div className="manage-categories">

            {/* Page Header */}
            <div className="categories-header">
                <div>
                    <h1>Manage Categories</h1>
                    <p>Manage all categories in your coffee shop.</p>
                </div>

                <button
                    className="add-category-button"
                    onClick={handleOpenAddForm}
                >
                    + Add Category
                </button>
            </div>

            {/* Add / Edit Form */}
            {showForm && (
                <div className="category-form-container">

                    <h2>
                        {editingCategoryId
                            ? 'Edit Category'
                            : 'Add New Category'}
                    </h2>

                    <form onSubmit={handleSaveCategory}>

                        <div className="form-group">
                            <label>Category Name</label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="Enter category name"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="category-checkbox">
                                <input
                                    type="checkbox"
                                    name="is_available"
                                    checked={formData.is_available}
                                    onChange={handleInputChange}
                                />

                                Available
                            </label>
                        </div>

                        <div className="form-buttons">

                            <button
                                type="submit"
                                disabled={saving}
                            >
                                {saving
                                    ? 'Saving...'
                                    : editingCategoryId
                                        ? 'Update Category'
                                        : 'Save Category'}
                            </button>

                            <button
                                type="button"
                                onClick={handleCancel}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {/* Categories Table */}
            <div className="categories-table-container">

                <div className="categories-table-header">
                    <h2>Categories List</h2>
                    <span>
                        Total Categories: {categories.length}
                    </span>
                </div>

                <table className="categories-table">

                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Category Name</th>
                            <th>Availability</th>
                            <th>Products Count</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {categories.length > 0 ? (

                            categories.map((category) => {

                                const productCount = products.filter(
                                    (product) =>
                                        product.category_id === category.id
                                ).length;

                                return (
                                    <tr key={category.id}>

                                        <td>{category.id}</td>

                                        <td className="category-name">
                                            {category.name}
                                        </td>

                                        <td>
                                            <span
                                                className={`category-status ${
                                                    category.is_available
                                                        ? 'category-active'
                                                        : 'category-inactive'
                                                }`}
                                            >
                                                {category.is_available
                                                    ? 'Available'
                                                    : 'Unavailable'}
                                            </span>
                                        </td>

                                        <td>{productCount}</td>

                                        <td className="category-actions">

                                            <button
                                                className="edit-button"
                                                onClick={() =>
                                                    handleEditCategory(category)
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="delete-button"
                                                onClick={() =>
                                                    handleDeleteCategory(category.id)
                                                }
                                            >
                                                Delete
                                            </button>

                                        </td>

                                    </tr>
                                );
                            })

                        ) : (

                            <tr>
                                <td colSpan="5" className="empty-categories">
                                    No categories found.
                                </td>
                            </tr>

                        )}

                    </tbody>

                </table>
            </div>

        </div>
    );
}

export default ManageCategories;