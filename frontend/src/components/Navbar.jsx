import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useApp } from "../App.jsx";

const Navbar = () => {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const { user, token, cart } = state;
  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/');
  };

  return (
    <nav className="w-full bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="font-bold text-2xl text-purple-800">Perfumix</Link>
        <div className="flex items-center space-x-4">
          <Link
            to="/shop"
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
          >
            Shop
          </Link>
          {!token ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 border border-purple-600 text-purple-600 rounded hover:bg-purple-50 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 border border-purple-600 text-purple-600 rounded hover:bg-purple-50 transition-colors"
              >
                Register
              </Link>
            </>
          ) : (
            <button
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
              onClick={handleLogout}
            >
              Logout
            </button>
          )}
          <Link
            to="/cart"
            className="relative px-4 py-2 border border-purple-600 text-purple-600 rounded hover:bg-purple-50 transition-colors flex items-center"
          >
            <ShoppingBag className="w-5 h-5 mr-1" />
            Cart
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
          </Link>
          {token && (
            <Link
              to="/profile"
              className="px-4 py-2 border border-purple-600 text-purple-600 rounded hover:bg-purple-50 transition-colors"
            >
              Profile
            </Link>
          )}
          {user && user.role === 'admin' && (
            <Link
              to="/admin"
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
            >
              Admin
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
