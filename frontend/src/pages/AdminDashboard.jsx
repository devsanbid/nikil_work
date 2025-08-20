import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../App.jsx';
import {
  Package, Users, ShoppingCart, DollarSign,
  TrendingUp, Calendar, ArrowLeft, Search, Filter, Eye, Edit2, Trash2, Plus, LogOut
} from 'lucide-react';

const CATEGORY_OPTIONS = [
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
  { value: 'unisex', label: 'Unisex' },
  { value: 'luxury', label: 'Luxury' },
  { value: 'designer', label: 'Designer' },
  { value: 'niche', label: 'Niche' }
];

const FRAGRANCE_FAMILY_OPTIONS = [
  { value: 'floral', label: 'Floral' },
  { value: 'oriental', label: 'Oriental' },
  { value: 'woody', label: 'Woody' },
  { value: 'fresh', label: 'Fresh' },
  { value: 'citrus', label: 'Citrus' },
  { value: 'fruity', label: 'Fruity' },
  { value: 'spicy', label: 'Spicy' },
  { value: 'aquatic', label: 'Aquatic' },
  { value: 'gourmand', label: 'Gourmand' }
];

const getBrandColor = (brand) => {
  const colors = {
    'Chanel': 'bg-pink-100 text-pink-800',
    'Dior': 'bg-purple-100 text-purple-800',
    'Tom Ford': 'bg-gray-100 text-gray-800',
    'Creed': 'bg-blue-100 text-blue-800',
    'Versace': 'bg-yellow-100 text-yellow-800',
    'Armani': 'bg-green-100 text-green-800'
  };
  return colors[brand] || 'bg-gray-100 text-gray-800';
};

const getStockColor = (stock) => {
  if (stock === 0) return 'bg-red-100 text-red-800';
  if (stock < 10) return 'bg-yellow-100 text-yellow-800';
  return 'bg-green-100 text-green-800';
};

const AdminDashboard = () => {
  const { dispatch, api } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/login');
  };
  const location = useLocation();
  const isPerfumeRoute = location.pathname.includes('/admin/perfumes');
  
  const [stats, setStats] = useState({
    totalPerfumes: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    recentOrders: [],
    lowStockPerfumes: [],
  });
  const [loading, setLoading] = useState(true);
  
  const [perfumes, setPerfumes] = useState([]);
  const [filteredPerfumes, setFilteredPerfumes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('view');
  const [selectedPerfume, setSelectedPerfume] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: 'unisex',
    fragranceFamily: 'floral',
    size: '',
    price: '',
    description: '',
    stock: '',
    image: null
  });

  useEffect(() => {
    if (isPerfumeRoute) {
      fetchPerfumes();
    } else {
      fetchDashboardData();
    }
    // eslint-disable-next-line
  }, [isPerfumeRoute]);
  
  useEffect(() => {
    if (isPerfumeRoute) {
      filterPerfumes();
    }
  }, [perfumes, searchTerm, categoryFilter, isPerfumeRoute]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/dashboard');
      const dashboardData = response.data.stats;
      
      setStats({
        totalPerfumes: dashboardData.totalPerfumes || 0,
        totalUsers: dashboardData.totalUsers || 0,
        totalOrders: dashboardData.totalOrders || 0,
        totalRevenue: dashboardData.totalRevenue || 0,
        recentOrders: dashboardData.recentOrders || [],
        lowStockPerfumes: dashboardData.lowStockPerfumes || [],
      });


    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  async function fetchPerfumes() {
    setLoading(true);
    try {
      const response = await api.get('/admin/perfumes');
      setPerfumes(response.data.perfumes || []);
    } catch (e) {
      setPerfumes([]);
    } finally {
      setLoading(false);
    }
  }

  function filterPerfumes() {
    let filtered = perfumes;
    
    if (searchTerm) {
      filtered = filtered.filter(perfume => 
        perfume.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        perfume.brand.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(perfume => perfume.category === categoryFilter);
    }
    
    setFilteredPerfumes(filtered);
  }

  function openModal(mode, perfume = null) {
    setModalMode(mode);
    setSelectedPerfume(perfume);
    if (perfume && mode === 'edit') {
      setFormData({
        name: perfume.name,
        brand: perfume.brand,
        category: perfume.category,
        fragranceFamily: perfume.fragranceFamily || 'floral',
        size: perfume.size || '',
        price: perfume.price,
        description: perfume.description,
        stock: perfume.stock,
        image: null
      });
    } else if (mode === 'add') {
      setFormData({
        name: '',
        brand: '',
        category: 'unisex',
        fragranceFamily: 'floral',
        size: '',
        price: '',
        description: '',
        stock: '',
        image: null
      });
    }
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setSelectedPerfume(null);
    setFormData({
      name: '',
      brand: '',
      category: 'unisex',
      fragranceFamily: 'floral',
      size: '',
      price: '',
      description: '',
      stock: '',
      image: null
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    
    console.log('Form data before validation:', formData);
    
    if (!formData.name || formData.name.trim().length < 2) {
      alert('Name must be at least 2 characters long');
      return;
    }
    if (!formData.brand || formData.brand.trim().length < 2) {
      alert('Brand must be at least 2 characters long');
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      alert('Price must be a positive number');
      return;
    }
    if (!formData.description || formData.description.trim().length < 10) {
      alert('Description must be at least 10 characters long');
      return;
    }
    if (!formData.stock || parseInt(formData.stock) < 0) {
      alert('Stock must be a non-negative number');
      return;
    }
    if (!formData.size || parseInt(formData.size) <= 0 || parseInt(formData.size) > 1000) {
      alert('Size must be between 1 and 1000 ml');
      return;
    }
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name.trim());
      formDataToSend.append('brand', formData.brand.trim());
      formDataToSend.append('category', formData.category);
      formDataToSend.append('fragranceFamily', formData.fragranceFamily);
      formDataToSend.append('size', formData.size);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('description', formData.description.trim());
      formDataToSend.append('stock', formData.stock);
      if (formData.image) {
        formDataToSend.append('image', formData.image);
      }
      
      console.log('FormData entries:');
      for (let [key, value] of formDataToSend.entries()) {
        console.log(key, value);
      }

      if (modalMode === 'add') {
        await api.post('/admin/perfumes', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.put(`/admin/perfumes/${selectedPerfume.id}`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      
      fetchPerfumes();
      closeModal();
    } catch (error) {
      console.error('Error saving perfume:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      if (error.response?.data?.errors) {
        console.error('Validation errors:', error.response.data.errors);
        alert(`Validation errors: ${error.response.data.errors.map(e => e.msg).join(', ')}`);
      } else {
        alert('Error saving perfume. Please try again.');
      }
    }
  }

  async function handleDelete(perfumeId) {
    if (window.confirm('Are you sure you want to delete this perfume?')) {
      try {
        await api.delete(`/admin/perfumes/${perfumeId}`);
        fetchPerfumes();
      } catch (error) {
        console.error('Error deleting perfume:', error);
      }
    }
  }





  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (isPerfumeRoute) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link to="/admin" className="text-gray-600 hover:text-gray-900">
                  <ArrowLeft className="w-6 h-6" />
                </Link>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Perfume Management</h1>
                  <p className="text-gray-600">Manage your perfume inventory</p>
                </div>
              </div>
              <button
                onClick={() => openModal('add')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Add Perfume</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search perfumes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Filter className="text-gray-400 w-5 h-5" />
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Categories</option>
                    {CATEGORY_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Brand</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredPerfumes.map((perfume) => (
                    <tr key={perfume.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <img
                          src={perfume.imageUrl ? `http://localhost:3000${perfume.imageUrl}` : '/api/placeholder/60/60'}
                          alt={perfume.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{perfume.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getBrandColor(perfume.brand)}`}>
                          {perfume.brand}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-900 capitalize">{perfume.category}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-900 font-medium">${perfume.price}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStockColor(perfume.stock)}`}>
                          {perfume.stock} units
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => openModal('view', perfume)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openModal('edit', perfume)}
                            className="text-green-600 hover:text-green-900"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(perfume.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredPerfumes.length === 0 && (
              <div className="text-center py-12">
                <Package className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No perfumes found</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by adding a new perfume.</p>
              </div>
            )}
          </div>

          {showModal && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
              <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    {modalMode === 'view' ? 'Perfume Details' : modalMode === 'edit' ? 'Edit Perfume' : 'Add New Perfume'}
                  </h3>
                  <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                    ×
                  </button>
                </div>

                {modalMode === 'view' && selectedPerfume ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Name</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedPerfume.name}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fragrance Family</label>
                        <select
                          value={formData.fragranceFamily}
                          onChange={(e) => setFormData({...formData, fragranceFamily: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {FRAGRANCE_FAMILY_OPTIONS.map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Size (ml) *</label>
                        <input
                          type="number"
                          value={formData.size}
                          onChange={(e) => setFormData({...formData, size: e.target.value})}
                          required
                          min="1"
                          max="1000"
                          placeholder="Enter size in ml (1-1000)"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Brand</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedPerfume.brand}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Category</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedPerfume.category}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Price</label>
                        <p className="mt-1 text-sm text-gray-900">${selectedPerfume.price}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Stock</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedPerfume.stock} units</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Created</label>
                        <p className="mt-1 text-sm text-gray-900">{new Date(selectedPerfume.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500">Description</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedPerfume.description}</p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          required
                          minLength={2}
                          maxLength={100}
                          placeholder="Enter perfume name (2-100 characters)"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Brand *</label>
                        <input
                          type="text"
                          value={formData.brand}
                          onChange={(e) => setFormData({...formData, brand: e.target.value})}
                          required
                          minLength={2}
                          maxLength={50}
                          placeholder="Enter brand name (2-50 characters)"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                          value={formData.category}
                          onChange={(e) => setFormData({...formData, category: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {CATEGORY_OPTIONS.map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fragrance Family</label>
                        <select
                          value={formData.fragranceFamily}
                          onChange={(e) => setFormData({...formData, fragranceFamily: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {FRAGRANCE_FAMILY_OPTIONS.map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Size (ml) *</label>
                        <input
                          type="number"
                          value={formData.size}
                          onChange={(e) => setFormData({...formData, size: e.target.value})}
                          required
                          min="1"
                          max="1000"
                          placeholder="Enter size in ml (1-1000)"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={formData.price}
                          onChange={(e) => setFormData({...formData, price: e.target.value})}
                          required
                          placeholder="Enter price (e.g., 99.99)"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
                        <input
                          type="number"
                          min="0"
                          value={formData.stock}
                          onChange={(e) => setFormData({...formData, stock: e.target.value})}
                          required
                          placeholder="Enter stock quantity"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setFormData({...formData, image: e.target.files[0]})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        rows={3}
                        minLength={10}
                        maxLength={1000}
                        placeholder="Enter detailed description (10-1000 characters)"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div className="flex justify-end space-x-3 pt-4">
                      <button
                        type="button"
                        onClick={closeModal}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        {modalMode === 'add' ? 'Add Perfume' : 'Update Perfume'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header with Navigation */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <Link
              to="/"
              className="flex items-center text-purple-600 hover:text-purple-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Home
            </Link>
            <div className="flex space-x-4">
              <Link
                to="/admin/users"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <Users className="w-4 h-4 mr-2" />
                Manage Users
              </Link>
              <Link
                to="/admin/orders"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Manage Orders
              </Link>
              <Link
                to="/admin/perfumes"
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center"
              >
                <Package className="w-4 h-4 mr-2" />
                Manage Products
              </Link>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here&apos;s what&apos;s happening with your store.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard icon={<Package className="w-6 h-6 text-purple-600" />} label="Total Products" value={stats.totalPerfumes} bg="bg-purple-100" />
          <StatsCard icon={<Users className="w-6 h-6 text-blue-600" />} label="Total Users" value={stats.totalUsers} bg="bg-blue-100" />
          <StatsCard icon={<ShoppingCart className="w-6 h-6 text-green-600" />} label="Total Orders" value={stats.totalOrders} bg="bg-green-100" />
          <StatsCard icon={<DollarSign className="w-6 h-6 text-yellow-600" />} label="Total Revenue" value={`$${stats.totalRevenue.toFixed(2)}`} bg="bg-yellow-100" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Orders */}
          <div className="bg-white rounded-lg shadow-md">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
            </div>
            <div className="p-6">
              {stats.recentOrders.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No orders found</p>
              ) : (
                <div className="space-y-4">
                  {stats.recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">
                          Order #{order.id?.slice(-8)}
                        </p>
                        <p className="text-sm text-gray-600">
                          {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">
                          ${order.totalAmount ? Number(order.totalAmount).toFixed(2) : "0.00"}
                        </p>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : "Unknown"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Low Stock Alert */}
          <div className="bg-white rounded-lg shadow-md">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Low Stock Alert</h2>
            </div>
            <div className="p-6">
              {stats.lowStockPerfumes.length === 0 ? (
                <p className="text-gray-500 text-center py-4">All products are well stocked</p>
              ) : (
                <div className="space-y-4">
                  {stats.lowStockPerfumes.map((perfume) => (
                    <div key={perfume.id} className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                      <div className="flex items-center space-x-4">
                        <img
                          src={perfume.image}
                          alt={perfume.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                        <div>
                          <p className="font-medium text-gray-900">{perfume.name}</p>
                          <p className="text-sm text-gray-600">{perfume.brand}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-red-600">{perfume.stock} left</p>
                        <p className="text-sm text-gray-500">${perfume.price}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/admin/perfumes"
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors"
            >
              <div className="text-center">
                <Package className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-600">Add New Product</p>
              </div>
            </Link>
            <Link
              to="/admin/orders"
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors"
            >
              <div className="text-center">
                <TrendingUp className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-600">View Analytics</p>
              </div>
            </Link>
            <Link
              to="/admin/users"
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors"
            >
              <div className="text-center">
                <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-600">Manage Users</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

function StatsCard({ icon, label, value, bg }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${bg}`}>{icon}</div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
