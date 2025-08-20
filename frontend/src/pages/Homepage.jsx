import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import FeaturedProducts from "../components/FeaturedProduct";
import CategoriesSection from "../components/CategoriesSection";
import Footer from "../components/Footer"; 
import { useApp } from "../App.jsx"; 

const Home = () => {
  const { state, dispatch, api } = useApp();
  const navigate = useNavigate();
  const [featuredPerfumes, setFeaturedPerfumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedPerfumes();
    // eslint-disable-next-line
  }, []);

  const fetchFeaturedPerfumes = async () => {
    try {
      const response = await api.get('/perfumes/featured');
      setFeaturedPerfumes(response.data.perfumes || response.data);
    } catch (error) {
      console.error("Error fetching featured perfumes:", error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (perfume) => {
    if (!state.user || !state.token) {
      alert('Please login to add items to cart');
      navigate('/login');
      return;
    }

    try {
      const response = await api.post('/orders/cart/items', {
        perfumeId: perfume.id,
        quantity: 1
      });

      dispatch({
        type: "ADD_TO_CART",
        payload: {
          id: perfume.id,
          name: perfume.name,
          price: perfume.price,
          image: `http://localhost:3000${perfume.imageUrl}`,
          quantity: 1,
        },
      });

      alert('Successfully added to cart!');
    } catch (error) {
      console.error('Add to cart error:', error);
      if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert('Failed to add item to cart. Please try again.');
      }
    }
  };

  const viewProduct = (perfumeId) => {
    navigate(`/product/${perfumeId}`);
  };

  const handleCategory = (category) => {
    dispatch({ type: 'SET_CATEGORY', payload: category });
    navigate('/shop');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <HeroSection onShop={() => navigate('/shop')} />
      <FeaturedProducts
        perfumes={featuredPerfumes}
        loading={loading}
        onView={viewProduct}
        onAdd={addToCart}
        user={state.user}
        onShop={() => navigate('/shop')}
      />
      <CategoriesSection onCategory={handleCategory} />
      <Footer />
    </div>
  );
};

export default Home;
