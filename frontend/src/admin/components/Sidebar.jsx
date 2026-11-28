import { NavLink } from "react-router-dom";


function Sidebar (){
    return(
       <aside className="admin-sidebar">
        <div className="sidebar-logo">
            <h2>CAFFEE SHAGAF</h2>
            <p>Admin Panel</p>
        </div>
        <nav className="sidebar-menu">
            <NavLink to="/admin" end >Dashboard</NavLink>
            <NavLink to="/admin/products" >Products</NavLink>
            <NavLink to="/admin/categories" >Categories</NavLink>
            <NavLink to="/admin/orders" >Orders</NavLink>
        </nav>
       </aside>
    );
}

export default Sidebar;
