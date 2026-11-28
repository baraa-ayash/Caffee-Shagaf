import { useEffect, useState } from 'react';
import api from '../../../services/api';

function ManageOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);

    const statuses = [
        'pending',
        'preparing',
        'ready',
        'completed',
        'cancelled',
    ];

    const statusLabels = {
        pending: 'Pending',
        preparing: 'Preparing',
        ready: 'Ready',
        completed: 'Completed',
        cancelled: 'Cancelled',
    };

    const orderTypeLabels = {
        dine_in: 'Dine In',
        takeaway: 'Takeaway',
        delivery: 'Delivery',
    };

    // Fetch all orders
    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/orders');

            setOrders(response.data.orders);
        } catch (err) {
            console.error(err);
            setError('Failed to load orders.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // Update order status
    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await api.put(`/orders/${orderId}`, {
                status: newStatus,
            });

            alert('Order status updated successfully!');

            await fetchOrders();

            if (selectedOrder?.id === orderId) {
                const response = await api.get(`/orders/${orderId}`);
                setSelectedOrder(response.data.order);
            }
        } catch (err) {
            console.error(err);
            alert(
                err.response?.data?.message ||
                'Failed to update order status.'
            );
        }
    };

    // Delete order
    const handleDeleteOrder = async (orderId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this order?'
        );

        if (!confirmed) return;

        try {
            await api.delete(`/orders/${orderId}`);

            alert('Order deleted successfully!');

            setSelectedOrder(null);

            await fetchOrders();
        } catch (err) {
            console.error(err);
            alert('Failed to delete order.');
        }
    };

    // Show order details
    const handleShowDetails = async (orderId) => {
        try {
            const response = await api.get(`/orders/${orderId}`);
            setSelectedOrder(response.data.order);
        } catch (err) {
            console.error(err);
            alert('Failed to load order details.');
        }
    };

    if (loading) {
        return <div className="orders-loading">Loading orders...</div>;
    }

    return (
        <div className="manage-orders">

            <div className="orders-header">
                <div>
                    <h2>Manage Orders</h2>
                    <p>View and manage all customer orders.</p>
                </div>

                <button
                    className="refresh-orders-button"
                    onClick={fetchOrders}
                >
                    Refresh
                </button>
            </div>

            {error && (
                <div className="orders-error">
                    {error}
                </div>
            )}

            <div className="orders-summary">
                <div className="order-summary-card">
                    <h3>Total Orders</h3>
                    <span>{orders.length}</span>
                </div>

                <div className="order-summary-card">
                    <h3>Pending Orders</h3>
                    <span>
                        {orders.filter(order => order.status === 'pending').length}
                    </span>
                </div>

                <div className="order-summary-card">
                    <h3>Completed Orders</h3>
                    <span>
                        {orders.filter(order => order.status === 'completed').length}
                    </span>
                </div>
            </div>

            <div className="orders-table-container">

                <div className="orders-table-header">
                    <h3>Orders List</h3>
                </div>

                {orders.length === 0 ? (
                    <div className="empty-orders">
                        No orders found.
                    </div>
                ) : (
                    <table className="orders-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Customer</th>
                                <th>Order Type</th>
                                <th>Total Price</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {orders.map(order => (
                                <tr key={order.id}>
                                    <td>#{order.id}</td>

                                    <td>
                                        {order.customer_name || 'Walk-in Customer'}
                                    </td>

                                    <td>
                                        {orderTypeLabels[order.order_type]}
                                    </td>

                                    <td>
                                        ${Number(order.total_price).toFixed(2)}
                                    </td>

                                    <td>
                                        <span className={`order-status status-${order.status}`}>
                                            {statusLabels[order.status]}
                                        </span>
                                    </td>

                                    <td>
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </td>

                                    <td className="order-actions">
                                        <button
                                            className="view-order-button"
                                            onClick={() => handleShowDetails(order.id)}
                                        >
                                            View
                                        </button>

                                        <button
                                            className="delete-order-button"
                                            onClick={() => handleDeleteOrder(order.id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Order Details Modal */}
            {selectedOrder && (
                <div className="order-modal-overlay">
                    <div className="order-modal">

                        <div className="order-modal-header">
                            <h3>Order #{selectedOrder.id} Details</h3>

                            <button
                                className="close-order-modal"
                                onClick={() => setSelectedOrder(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="order-details-content">

                            <div className="order-info-grid">
                                <p>
                                    <strong>Customer:</strong>{' '}
                                    {selectedOrder.customer_name || 'Walk-in Customer'}
                                </p>

                                <p>
                                    <strong>Phone:</strong>{' '}
                                    {selectedOrder.phone || '-'}
                                </p>

                                <p>
                                    <strong>Order Type:</strong>{' '}
                                    {orderTypeLabels[selectedOrder.order_type]}
                                </p>

                                <p>
                                    <strong>Table Number:</strong>{' '}
                                    {selectedOrder.table_number || '-'}
                                </p>

                                <p>
                                    <strong>Address:</strong>{' '}
                                    {selectedOrder.address || '-'}
                                </p>

                                <p>
                                    <strong>Date:</strong>{' '}
                                    {new Date(selectedOrder.created_at).toLocaleString()}
                                </p>
                            </div>

                            <h4>Ordered Products</h4>

                            <table className="order-items-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Price</th>
                                        <th>Quantity</th>
                                        <th>Total</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {selectedOrder.items?.map(item => (
                                        <tr key={item.id}>
                                            <td>
                                                {item.product?.name || 'Product unavailable'}
                                            </td>

                                            <td>
                                                ${Number(item.price).toFixed(2)}
                                            </td>

                                            <td>{item.quantity}</td>

                                            <td>
                                                ${(Number(item.price) * item.quantity).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div className="order-total-details">
                                <p>
                                    Delivery Fee:
                                    <strong>
                                        ${Number(selectedOrder.delivery_fee || 0).toFixed(2)}
                                    </strong>
                                </p>

                                <p className="final-order-total">
                                    Total:
                                    <strong>
                                        ${Number(selectedOrder.total_price).toFixed(2)}
                                    </strong>
                                </p>
                            </div>

                            <div className="order-status-control">
                                <label>Update Order Status</label>

                                <select
                                    value={selectedOrder.status}
                                    onChange={(e) =>
                                        handleStatusChange(
                                            selectedOrder.id,
                                            e.target.value
                                        )
                                    }
                                >
                                    {statuses.map(status => (
                                        <option key={status} value={status}>
                                            {statusLabels[status]}
                                        </option>
                                    ))}
                                </select>
                            </div>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default ManageOrders;