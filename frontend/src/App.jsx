import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';

import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/components/pages/Dashboard';
import ManageProducts from './admin/components/pages/ManageProducts';
import ManageCategories from './admin/components/pages/ManageCategories';
import ManageOrders from './admin/components/pages/ManageOrders';
import Login from './admin/components/pages/Login';

import './App.css';

// حماية صفحات الإدارة
function ProtectedAdmin() {
    const token = localStorage.getItem('admin_token');

    return token ? <Outlet /> : <Navigate to="/admin/login" replace />;
}

function App() {
    return (
        <CartProvider>
            <BrowserRouter>
                <Routes>
                    {/* Customer Pages */}
                    <Route path="/" element={<><Navbar /><Home /><Footer /></>} />
                    <Route path="/menu" element={<><Navbar /><Menu /><Footer /></>} />
                    <Route path="/cart" element={<><Navbar /><Cart /><Footer /></>} />
                    <Route path="/checkout" element={<><Navbar /><Checkout /><Footer /></>} />

                    {/* Admin Login */}
                    <Route path="/admin/login" element={<Login />} />

                    {/* Protected Admin Pages */}
                    <Route element={<ProtectedAdmin />}>
                        <Route path="/admin" element={<AdminLayout />}>
                            <Route index element={<Dashboard />} />
                            <Route path="products" element={<ManageProducts />} />
                            <Route path="categories" element={<ManageCategories />} />
                            <Route path="orders" element={<ManageOrders />} />
                        </Route>
                    </Route>
                </Routes>
            </BrowserRouter>
        </CartProvider>
    );
}

export default App;