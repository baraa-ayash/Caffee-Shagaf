import api from "../services/api";
import { useState } from "react";
import { useContext } from "react";
import {CartContext} from '../context/CartContext';
import defaultCoffee from '../assets/default-coffee.jpeg';

function Checkout() {
  const [orderType,setorderType]=useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState({});
  const {cartItems,clearCart}=useContext(CartContext);
  const handleSubmit = async(e) => {
  e.preventDefault();

  const newErrors = {};

  if (!orderType) {
    newErrors.orderType = 'Please select an order type';
  }

  if (orderType === 'dine_in' && !tableNumber.trim()) {
    newErrors.tableNumber = 'Table number is required';
  }

  if (orderType === 'delivery') {
    if (!customerName.trim()) {
      newErrors.customerName = 'Customer name is required';
    }

    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!address.trim()) {
      newErrors.address = 'Delivery address is required';
    }
  }

  setErrors(newErrors);

  if (Object.keys(newErrors).length === 0) {
    const orderData={
      order_type:orderType,
      customer_name:customerName||null,
      phone:phone||null,
      address:address||null,
      table_number:tableNumber||null,
      items:cartItems.map((item)=> ({
        product_id:item.id,
        quantity: item.quantity,
      })),
    };
    try{
      const response=await api.post('/orders',orderData);
      console.log('order created', response.data);
      clearCart();
      alert('your order has been placed successfully!');
    }catch(error){
      console.log('order Error:', error.response?.data||error.message);
      alert('Failed to place your order,please try again.');
    }
  }
};
  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <h1>Complete Your Order</h1>
        <p>Please fill in your order details below.</p>
      </div>
      <div className="order-summary">
        <h2>Order Summary</h2>
        {cartItems.length===0?(<p>Your Cart is empty</p>): (
          <>
           {cartItems.map((item)=>(
            <div className="summary-item" key={item.id}>
              <img src={item.image_url || defaultCoffee} alt={item.name} />
              <div className="summary-item-info">
                <h3>{item.name}</h3>
                <p>Quantity : {item.quantity}</p>
                <p>${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            </div>
           ))}
           <div className="summary-total">
            <h3>Total:$ {cartItems.reduce((total,item)=>total+item.price*item.quantity,0).toFixed(2)}</h3>
           </div>
          </>
        )}
      </div>
      <form className="checkout-form" onSubmit={handleSubmit}>

        <div className="form-group">
          <label>Order Type</label>
          <select value={orderType} onChange={(e)=>setorderType(e.target.value)}>
            <option value="">Select Order Type</option>
            <option value="dine_in">Dine In</option>
            <option value="takeaway">Takeaway</option>
            <option value="delivery">Delivery</option>
          </select>
        </div>
        {errors.orderType && (
            <p className="error-message">{errors.orderType}</p>
          )}
        <div className="form-group">
         <label>Customer Name</label>
         <input type="text" placeholder="Enter your name" value={customerName} onChange={(e)=>setCustomerName(e.target.value)} />
       </div>
         {errors.customerName && (
            <p className="error-message">{errors.customerName}</p>
          )}
       <div className="form-group">
         <label>Phone Number</label>
         <input type="tel" placeholder="Enter your phone number" value={phone} onChange={(e)=>setPhone(e.target.value)} />
        </div>
          {errors.phone && (
            <p className="error-message">{errors.phone}</p>
          )}
        {orderType==='dine_in'&&(
          <div className="form-group">
            <label>Table number</label>
            <input type="number" placeholder="Enter table number" value={tableNumber} onChange={(e)=>setTableNumber(e.target.value)}/>
          </div>  
        )}
          {errors.tableNumber && (
            <p className="error-message">{errors.tableNumber}</p>
          )}
         {orderType==='delivery'&&(
          <div className="form-group">
            <label>Delivery address</label>
            <input type="text" placeholder="Enter ypur address" rows="3" value={address} onChange={(e)=>setAddress(e.target.value)} />
          </div>
        )}
          {errors.address && (
            <p className="error-message">{errors.address}</p>
          )}
        <button type="submit" className="confirm-order-button">Confirm Order</button>
      </form>
    </div>
  );
}

export default Checkout;