import React, { useState, useEffect } from 'react';
import { useApp } from '../App.jsx';
import { Minus, Plus, Trash2, ShoppingBag, CreditCard, ArrowLeft, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Cart = () => {
  const { state, dispatch, api } = useApp();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shippingAddress, setShippingAddress] = useState({
    fullName:
      (state.user?.firstName ? state.user.firstName : '') +
      (state.user?.lastName ? ' ' + state.user.lastName : ''),
    address: state.user?.address || '',
    city: '',
    postalCode: '',
    country: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('credit_card');

  useEffect(() => {
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {
    if (!state.user || !state.token) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get('/orders/cart/items');
      setCartItems(response.data.cartItems || []);
    } catch (error) {
      console.error('Error fetching cart items:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (cartItemId, newQuantity) => {
    try {
      if (newQuantity === 0) {
        await api.delete(`/orders/cart/items/${cartItemId}`);
        setCartItems(cartItems.filter(item => item.id !== cartItemId));
      } else {
        await api.put(`/orders/cart/items/${cartItemId}`, { quantity: newQuantity });
        setCartItems(cartItems.map(item => 
          item.id === cartItemId ? { ...item, quantity: newQuantity } : item
        ));
      }
    } catch (error) {
      console.error('Error updating cart:', error);
      alert('Failed to update cart. Please try again.');
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      await api.delete(`/orders/cart/items/${cartItemId}`);
      setCartItems(cartItems.filter(item => item.id !== cartItemId));
    } catch (error) {
      console.error('Error removing from cart:', error);
      alert('Failed to remove item from cart. Please try again.');
    }
  };

  const getTotalPrice = () => {
    return cartItems.reduce(
      (total, item) => total + (parseFloat(item.perfume?.price || 0) * item.quantity),
      0
    ).toFixed(2);
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const handleCheckout = async () => {
    if (!state.user) {
      navigate('/login');
      return;
    }

    if (!shippingAddress.fullName?.trim() || !shippingAddress.address?.trim() || !shippingAddress.city?.trim() || !shippingAddress.postalCode?.trim() || !shippingAddress.country?.trim()) {
      alert('Please fill in all shipping address fields.');
      return;
    }

    setIsCheckingOut(true);

    try {
      const orderData = {
        items: cartItems.map((item) => ({
          perfumeId: item.perfumeId,
          quantity: item.quantity
        })),
        shippingAddress: {
          street: `${shippingAddress.fullName.trim()}, ${shippingAddress.address.trim()}`,
          city: shippingAddress.city.trim(),
          postalCode: shippingAddress.postalCode.trim(),
          country: shippingAddress.country.trim()
        },
        paymentMethod
      };

      const response = await api.post('/orders', orderData);
      
      await api.delete('/orders/cart/clear');
      setCartItems([]);
      setShowCheckout(false);
      
      setTimeout(() => {
        dispatch({ type: 'SET_PAGE', payload: 'profile' });
        alert('Order placed successfully! Check your order history in the profile page.');
      }, 100);
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Error placing order. Please try again.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  // 1. Empty Cart view (add back/home at top)
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          {/* Back to Home Button */}
          <div className="w-full max-w-md mb-4 mx-auto">
          <button
            type="button"
            onClick={() => dispatch({ type: 'SET_PAGE', payload: 'home' })}
            className="flex items-center text-white hover:text-purple-200 focus:outline-none"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            <span>Back to Home</span>
          </button>
        </div>

        <div className="max-w-md w-full space-y-8">
          <div className="bg-white rounded-xl shadow-2xl p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">Your Cart is Empty</h2>
              <p className="text-gray-600 mt-2">Discover our amazing collection of premium fragrances</p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              <button
                onClick={() => dispatch({ type: 'SET_PAGE', payload: 'shop' })}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 transition-colors"
              >
                <Home className="w-4 h-4 mr-2" />
                Continue Shopping
              </button>
              <button
                onClick={() => dispatch({ type: 'SET_PAGE', payload: 'home' })}
                className="w-full flex justify-center items-center py-3 px-4 border border-purple-600 text-purple-600 rounded-md text-sm font-medium hover:bg-purple-50 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>
    );
  }

  // 2. Checkout view (add back/home at top)
  if (showCheckout) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800">
        <Navbar />
        {/* Back to Home Button */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 pt-12">
          <button
            type="button"
            onClick={() => dispatch({ type: 'SET_PAGE', payload: 'home' })}
            className="flex items-center text-white hover:text-purple-200 focus:outline-none"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            <span>Back to Home</span>
          </button>
        </div>
        {/* End Back Button */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* ...rest of your checkout as before... */}
          <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
              <h1 className="text-2xl font-bold">Checkout</h1>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        value={shippingAddress.fullName}
                        onChange={(e) => setShippingAddress({...shippingAddress, fullName: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                      <input
                        type="text"
                        value={shippingAddress.address}
                        onChange={(e) => setShippingAddress({...shippingAddress, address: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                        <input
                          type="text"
                          value={shippingAddress.city}
                          onChange={(e) => setShippingAddress({...shippingAddress, city: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                        <input
                          type="text"
                          value={shippingAddress.postalCode}
                          onChange={(e) => setShippingAddress({...shippingAddress, postalCode: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                      <input
                        type="text"
                        value={shippingAddress.country}
                        onChange={(e) => setShippingAddress({...shippingAddress, country: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h3>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          value="credit_card"
                          checked={paymentMethod === 'credit_card'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="mr-2"
                        />
                        Credit/Debit Card
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          value="paypal"
                          checked={paymentMethod === 'paypal'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="mr-2"
                        />
                        PayPal
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          value="cash_on_delivery"
                          checked={paymentMethod === 'cash_on_delivery'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="mr-2"
                        />
                        Cash on Delivery
                      </label>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="space-y-2">
                      {cartItems.map(item => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span>{item.perfume?.name} x {item.quantity}</span>
                          <span>${(parseFloat(item.perfume?.price || 0) * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-gray-200 mt-4 pt-4">
                      <div className="flex justify-between font-semibold text-lg">
                        <span>Total</span>
                        <span className="text-purple-600">${getTotalPrice()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 space-y-4">
                    <button
                      onClick={() => setShowCheckout(false)}
                      className="w-full border border-purple-600 text-purple-600 py-3 px-6 rounded-lg hover:bg-purple-50 transition-colors"
                    >
                      Back to Cart
                    </button>
                    <button
                      onClick={handleCheckout}
                      disabled={isCheckingOut}
                      className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {isCheckingOut ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      ) : (
                        <CreditCard className="w-5 h-5 mr-2" />
                      )}
                      {isCheckingOut ? 'Processing...' : 'Buy Now'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Cart (default view, add back/home at top)
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800">
      <Navbar />
      {/* Back to Home Button at the top */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 pt-12">
        <button
          type="button"
          onClick={() => dispatch({ type: 'SET_PAGE', payload: 'home' })}
          className="flex items-center text-white hover:text-purple-200 focus:outline-none"
        >
          <ArrowLeft className="w-5 h-5 mr-1" />
          <span>Back to Home</span>
        </button>
      </div>
      {/* End Back Button */}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
            <h1 className="text-2xl font-bold">
              Shopping Cart ({getTotalItems()} items)
            </h1>
          </div>
          <div className="p-6">
            {/* Cart Items */}
            <div className="space-y-6">
              {cartItems.map(item => (
                <div
                  key={item.id}
                  className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg"
                >
                  <img
                    src={`http://localhost:3000${item.perfume?.imageUrl}`}
                    alt={item.perfume?.name}
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {item.perfume?.name}
                    </h3>
                    <p className="text-purple-600 font-medium">
                      ${item.perfume?.price}
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                      className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-medium">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                      className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-lg font-semibold text-gray-900 min-w-20 text-right">
                    ${(parseFloat(item.perfume?.price || 0) * item.quantity).toFixed(2)}
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
            {/* Cart Summary */}
            <div className="mt-8 border-t border-gray-200 pt-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-medium text-gray-900">
                  Total ({getTotalItems()} items)
                </span>
                <span className="text-2xl font-bold text-purple-600">
                  ${getTotalPrice()}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => dispatch({ type: 'SET_PAGE', payload: 'shop' })}
                  className="flex-1 border border-purple-600 text-purple-600 py-3 px-6 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  Continue Shopping
                </button>
                <button
                  onClick={() => setShowCheckout(true)}
                  className="flex-1 bg-purple-600 text-white py-3 px-6 rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
