import { useState ,useContext} from 'react';
import { CartContext } from '../context/CartContext';
import api from '../services/api';
import { useEffect } from 'react';
import defaultCoffee from '../assets/default-coffee.jpeg';
import '../App.css';
function Menu() {
  useEffect(()=>{
    api.get('/products').then((response)=>{
      setProducts(response.data);
      console.log(response.data);
    }).catch((error)=>{
      console.log('Products API Error:',error);
    });
    api.get('/categories').then((response)=>{
      setCategories(response.data);
    }).catch((error)=>{
      console.log('Categories API Error',error)
    });
  },[]);
  const [selectedCategory,setSelectedCategory]=useState("All");
  const [products ,setProducts]=useState([]);
  const [categories,setCategories]=useState([]);
  const {addToCart}=useContext(CartContext);
  const filteredProducts=selectedCategory==="All"?products : products.filter((product)=>product.category_id===selectedCategory);
  return (
    <div className="menu-page">

      <div className="menu-header">
        <h1>Our Menu</h1>
        <p>
          Discover our delicious drinks and desserts,
          made with love just for you.
        </p>
      </div>
     <div className="menu-categories">
       <button className={selectedCategory === "All" ? "active" : ""}
         onClick={() => setSelectedCategory("All")}> All
       </button>
       {categories.map((category) => (
       <button key={category.id} className={
         selectedCategory === category.id ? "active" : ""
         }
         onClick={() => setSelectedCategory(category.id)} >
         {category.name}
       </button>
       ))}
     </div>
    <div className="products-container">
       {filteredProducts.map((product) => (
       <div className="product-card" key={product.id}>
       <img src={product.image_url || defaultCoffee} alt={product.name} />
      <div className="product-info">
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <span className="product-price">
          {Number(product.price).toFixed(2)}
        </span>
        <button onClick={()=>addToCart(product)}>Add to Cart</button>
      </div>
  </div>
))}
    </div>

    </div>
  );
}

export default Menu;