import React, { useState, useEffect } from 'react';
import { useApp } from '../App';
import { Search, Star, ShoppingCart, Grid, List, Filter, Eye } from 'lucide-react';
import Navbar from '../components/Navbar';

const Shop = () => {
  const { state, dispatch, api } = useApp();
  const [perfumes, setPerfumes] = useState([]);
  const [filteredPerfumes, setFilteredPerfumes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFragranceFamily, setSelectedFragranceFamily] = useState('all');
  const [priceRange, setPriceRange] = useState([0, 1000000]);
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    fetchPerfumes();
  }, []);

  useEffect(() => {
    filterAndSortPerfumes();
    // eslint-disable-next-line
  }, [perfumes, searchTerm, selectedCategory, selectedFragranceFamily, priceRange, sortBy]);

  const fetchPerfumes = async () => {
    setLoading(true);
    try {
      console.log('Fetching perfumes from API...');
      const response = await api.get('/perfumes');
      console.log('API Response:', response);
      console.log('Response data:', response.data);
      console.log('Perfumes array:', response.data.perfumes);
      console.log('Number of perfumes:', response.data.perfumes?.length || 0);
      setPerfumes(response.data.perfumes || []);
    } catch (error) {
      setPerfumes([]);
      console.error('Error fetching perfumes:', error);
      console.error('Error details:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortPerfumes = () => {
    console.log('Filtering perfumes. Current perfumes state:', perfumes);
    console.log('Search term:', searchTerm, 'Category:', selectedCategory, 'Fragrance family:', selectedFragranceFamily);
    let filtered = perfumes.filter((perfume) => {
      const matchesSearch =
        perfume.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        perfume.brand.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === 'all' || perfume.category === selectedCategory;
      const matchesFragranceFamily =
        selectedFragranceFamily === 'all' || perfume.fragranceFamily === selectedFragranceFamily;
      const matchesPrice = parseFloat(perfume.price) >= priceRange[0] && parseFloat(perfume.price) <= priceRange[1];
      return matchesSearch && matchesCategory && matchesFragranceFamily && matchesPrice;
    });

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'price-low') return parseFloat(a.price) - parseFloat(b.price);
      if (sortBy === 'price-high') return parseFloat(b.price) - parseFloat(a.price);
      return a.name.localeCompare(b.name);
    });

    console.log('Filtered perfumes result:', filtered);
    console.log('Number of filtered perfumes:', filtered.length);
    setFilteredPerfumes(filtered);
  };

  const addToCart = async (perfume) => {
    if (!state.user || !state.token) {
      alert('Please login to add items to cart');
      return;
    }

    try {
      const response = await api.post('/orders/cart/items', {
        perfumeId: perfume.id,
        quantity: 1
      });

      dispatch({
        type: 'ADD_TO_CART',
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

  // NEW: view details function
  const handleViewDetails = (perfumeId) => {
    dispatch({ type: 'SET_SELECTED_PERFUME', payload: perfumeId });
    dispatch({ type: 'SET_PAGE', payload: 'productDetail' });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedFragranceFamily('all');
    setPriceRange([0, 200]);
    setSortBy('name');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Shop Perfumes</h1>
          <p className="text-gray-600">Find your signature scent among our curated collection.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">

          {/* Sidebar Filters */}
          <aside className="lg:w-1/4">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <button
                  onClick={clearFilters}
                  className="text-sm text-purple-600 hover:text-purple-700"
                >
                  Clear All
                </button>
              </div>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search perfumes..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="all">All Categories</option>
                  <option value="women">Women</option>
                  <option value="men">Men</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>

              {/* Fragrance Family Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Fragrance Family</label>
                <select
                  value={selectedFragranceFamily}
                  onChange={(e) => setSelectedFragranceFamily(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="all">All Families</option>
                  <option value="floral">Floral</option>
                  <option value="oriental">Oriental</option>
                  <option value="fresh">Fresh</option>
                  <option value="woody">Woody</option>
                </select>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price up to: ${priceRange[1]}
                </label>
                <input
                  type="range"
                  min="0"
                  max="100000"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </aside>

          {/* Product Grid / List */}
          <main className="lg:w-3/4">
            {/* Toolbar */}
            <div className="bg-white rounded-lg shadow-md p-4 mb-6">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <span className="text-sm text-gray-600">{filteredPerfumes.length} products found</span>
                <div className="flex items-center gap-4">
                  {/* Sort By */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  >
                    <option value="name">Sort by Name</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                  </select>
                  {/* View Mode */}
                  <div className="flex rounded-md shadow-sm">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`px-3 py-2 text-sm font-medium rounded-l-md border ${
                        viewMode === 'grid'
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <Grid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`px-3 py-2 text-sm font-medium rounded-r-md border-l-0 border ${
                        viewMode === 'list'
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Products */}
            {filteredPerfumes.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600">Try adjusting your filters or search terms</p>
              </div>
            ) : (
              <div className={`grid gap-6 ${
                viewMode === 'grid'
                  ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                  : 'grid-cols-1'
              }`}>
                {filteredPerfumes.map((perfume) => (
                  <div key={perfume.id} className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden ${
                    viewMode === 'list' ? 'flex' : ''
                  }`}>
                    <div className={`${viewMode === 'list' ? 'w-48 flex-shrink-0' : ''} relative`}>
                      <img
                        src={`http://localhost:3000${perfume.imageUrl}`}
                        alt={perfume.name}
                        className={`object-cover ${
                          viewMode === 'list' ? 'w-full h-full' : 'w-full h-64'
                        }`}
                      />
                      {perfume.isFeatured && (
                        <div className="absolute top-4 left-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            Featured
                          </span>
                        </div>
                      )}
                      {perfume.stock < 5 && (
                        <div className="absolute top-4 right-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Low Stock
                          </span>
                        </div>
                      )}
                    </div>
                    <div className={`p-6 ${viewMode === 'list' ? 'flex-1 flex flex-col justify-between' : ''}`}>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{perfume.name}</h3>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-600 mb-2">{perfume.brand}</p>
                        <p className="text-sm text-gray-500 mb-3">{perfume.description}</p>
                        <div className="flex items-center space-x-4 mb-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {perfume.category}
                          </span>
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {perfume.fragranceFamily}
                          </span>
                          <span className="text-sm text-gray-500">{perfume.size}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-center justify-between space-x-2 mt-2">
                        <div className="flex flex-col">
                          <span className="text-2xl font-bold text-purple-600">${perfume.price}</span>
                          <span className="text-sm text-gray-500">{perfume.stock} in stock</span>
                        </div>
                        <div className="flex flex-col gap-2">
                          {/* ADD TO CART button */}
                          <button
                            onClick={() => addToCart(perfume)}
                            disabled={perfume.stock === 0}
                            className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                            <ShoppingCart className="w-4 h-4 mr-2" />
                            {perfume.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Shop;
