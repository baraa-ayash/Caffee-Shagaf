import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import { Link } from "react-router-dom";
import defaultCoffee from '../assets/default-coffee.jpeg';

function Cart() {
  const {cartItems ,increaseQuantity,decreaseQuantity}=useContext(CartContext);
  const totalPrice=cartItems.reduce((total,item)=>total+item.price * item.quantity,0);
  return (
    <div className="cart-page">
    <h1>Shopping Cart</h1>

    {cartItems.length === 0 ? (
    <p>Your cart is empty.</p>
    ) : (
    <div className="cart-items">
      {cartItems.map((item) => (
        <div className="cart-item" key={item.id}>
          <img src={item.image_url || defaultCoffee} alt={item.name} />

          <div>
            <h3>{item.name}</h3>
            <p>Price: ${Number(item.price).toFixed(2)}</p>
            <div className="quantity-controls">
              <button onClick={()=>decreaseQuantity(item.id)}>-</button>
              <span>{item.quantity}</span>
              <button onClick={()=>increaseQuantity(item.id)}>+</button>
            </div>
            <p>
              Subtotal: ${(item.price * item.quantity).toFixed(2)}
            </p>
          </div>
        </div>
      ))}
    </div>
    )}
    <div>
      <h2 className="cart-total">Total:{totalPrice.toFixed(2)}</h2>
    </div>
    <Link to="/Checkout" className="checkout-button"> Proceed to checkout</Link>
    </div>
  );
}

export default Cart;