import React, { useState, useEffect } from 'react';
import { useApp } from '../App.jsx';
import { ShoppingCart, Star, Plus, Minus } from 'lucide-react';
import Navbar from '../components/Navbar';

const ProductDetail = () => {
  const { state, dispatch, api } = useApp();
  const [perfumes, setPerfumes] = useState([]);
  const [loading, setLoading] = useState(true);
  // Optionally, hold per-product quantity for quick addition UX
  const [quantities, setQuantities] = useState({}); // { [perfumeId]: number }

  useEffect(() => {
    fetchPerfumes();
  }, []);

  const fetchPerfumes = async () => {
    setLoading(true);
    try {
      const response = await api.get('/perfumes');
      setPerfumes(response.data.perfumes || []);
      // initialize all quantites as 1
      const startQuantities = {};
      (response.data.perfumes || []).forEach(p => { startQuantities[p.id] = 1; });
      setQuantities(startQuantities);
    } catch (e) {
      setPerfumes([]);
    } finally {
      setLoading(false);
    }
  };

  const increaseQty = (id, stock) => {
    setQuantities(q => ({ ...q, [id]: Math.min((q[id] || 1) + 1, stock) }));
  };
  const decreaseQty = (id) => {
    setQuantities(q => ({ ...q, [id]: Math.max((q[id] || 1) - 1, 1) }));
  };

  const addToCart = async (perfume) => {
    if (!state.user || !state.token) {
      alert('Please login to add items to cart');
      navigate('/login');
      return;
    }

    const quantity = quantities[perfume.id] || 1;

    try {
      const response = await api.post('/orders/cart/items', {
        perfumeId: perfume.id,
        quantity: quantity
      });

      dispatch({
        type: 'ADD_TO_CART',
        payload: {
          id: perfume.id,
          name: perfume.name,
          price: perfume.price,
          image: `http://localhost:3000${perfume.imageUrl}`,
          quantity: quantity,
        }
      });

      alert(`Successfully added ${quantity} item(s) to cart!`);
    } catch (error) {
      console.error('Add to cart error:', error);
      if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert('Failed to add item to cart. Please try again.');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 to-pink-800">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-pink-800">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl text-white font-bold mb-10 text-center">All Perfumes</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {perfumes.map(perfume => (
            <div
              key={perfume.id}
              className="bg-white rounded-xl shadow-lg p-6 flex flex-col"
            >
              <div className="relative mb-6">
                <img
                  src={`http://localhost:3000${perfume.imageUrl}`}
                  alt={perfume.name}
                  className="w-full h-56 object-cover rounded-lg mb-3"
                />
                {perfume.isFeatured && (
                  <span className="absolute top-4 left-4 inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                    Featured
                  </span>
                )}
                {perfume.stock < 5 && (
                  <span className="absolute top-4 right-4 inline-flex items-center px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                    Low Stock
                  </span>
                )}
              </div>
              <div className="flex-1 flex flex-col">
                <h2 className="text-xl font-bold text-gray-900">{perfume.name}</h2>
                <p className="text-lg text-purple-600 mb-1">{perfume.brand}</p>
                <div className="flex items-center mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                  ))}
                  <span className="ml-2 text-sm text-gray-500">(4.8/5)</span>
                </div>
                <p className="text-gray-600 mb-2">{perfume.description}</p>
                <div className="flex space-x-2 mb-3">
                  <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">{perfume.category}</span>
                  <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">{perfume.fragranceFamily}</span>
                  <span className="text-xs text-gray-500">{perfume.size}</span>
                </div>
                <div className="flex items-center space-x-2 mb-2">
                  <span className={`w-3 h-3 rounded-full ${perfume.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`}></span>
                  <span className="text-xs text-gray-600">
                    {perfume.stock > 0 ? `${perfume.stock} in stock` : 'Out of stock'}
                  </span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl font-bold text-purple-600">${perfume.price}</span>
                  {/* Qty selector */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => decreaseQty(perfume.id)}
                      disabled={quantities[perfume.id] <= 1}
                      className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition disabled:opacity-50"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-medium">{quantities[perfume.id]}</span>
                    <button
                      onClick={() => increaseQty(perfume.id, perfume.stock)}
                      disabled={quantities[perfume.id] >= perfume.stock}
                      className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => addToCart(perfume)}
                  disabled={perfume.stock === 0}
                  className="mt-auto py-3 flex items-center justify-center bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg"
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  {perfume.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
