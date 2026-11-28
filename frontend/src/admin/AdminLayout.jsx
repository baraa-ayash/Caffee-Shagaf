import { Outlet } from "react-router-dom";
import Sidebar from './components/Sidebar';
import AdminNavbar from './components/AdminNavbar';
import './admin.css';

function AdminLayout(){
    return (
        <div className="admin-layout">
            <Sidebar/>
            <div className="admin-main">
                <AdminNavbar/>
                <div className="admin-content">
                    <Outlet/>
                </div>
            </div>
        </div>
    );
}

export default AdminLayout;