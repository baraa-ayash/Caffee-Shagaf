import { useState, useEffect } from 'react';
import api from '../../../services/api';

function Dashboard() {
    const [stats, setStats] = useState({
        products: 0,
        categories: 0,
        orders: 0,
        pendingOrders: 0,
    });

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const fetchDashboardData = async () => {
        try {
            setError('');

            const [productsResponse, categoriesResponse, ordersResponse] =
                await Promise.all([
                    api.get('/products'),
                    api.get('/categories'),
                    api.get('/orders'),
                ]);

            const products = productsResponse.data;
            const categories = categoriesResponse.data;
            const orders = ordersResponse.data.orders;

            setStats({
                products: products.length,
                categories: categories.length,
                orders: orders.length,
                pendingOrders: orders.filter(
                    (order) => order.status === 'pending'
                ).length,
            });
        } catch (err) {
            console.error('Dashboard Error:', err.response?.data || err.message);
            setError('Failed to load dashboard data.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchDashboardData();
    };

    return (
        <div className="dashboard-page">
            <div className="dashboard-header">
                <h1>Dashboard Overview</h1>
                <p>Welcome to Caffee Shagaf Management System.</p>

                <button
                    className="refresh-button"
                    onClick={handleRefresh}
                    disabled={refreshing}
                >
                    {refreshing ? 'Refreshing...' : '↻ Refresh'}
                </button>
            </div>

            {loading && <p>Loading dashboard data...</p>}
            {error && <p className="login-error">{error}</p>}

            <div className="dashboard-cards">
                <div className="dashboard-card">
                    <h3>Total Products</h3>
                    <p>{stats.products}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Total Categories</h3>
                    <p>{stats.categories}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Total Orders</h3>
                    <p>{stats.orders}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Pending Orders</h3>
                    <p>{stats.pendingOrders}</p>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;