import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, User, Menu, X, Package, Heart, Bell, Settings } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../ui/button';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../hooks/useCart';
import notificationService from '../services/notificationService';
const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated, logout, isAdmin } = useAuth();
  const { cart } = useCart();
  const { data: unreadNotifications = [] } = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: notificationService.getUnreadNotifications,
    enabled: isAuthenticated,
    refetchInterval: 30000, // Poll every 30 seconds
    refetchIntervalInBackground: true // Continue polling when tab is not active
  });
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };
  const handleLogout = async () => {
    await logout();
    navigate('/');
  };
  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">M</span>
              </div>
              <span className="text-xl font-bold text-gray-900">MillerStore</span>
            </Link>
          </div>
          {}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearch} className="w-full">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
            </form>
          </div>
          {}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/products" className="text-gray-700 hover:text-primary transition-colors">
              Products
            </Link>
            {isAuthenticated && !isAdmin && (
              <>
                <Link to="/orders" className="text-gray-700 hover:text-primary transition-colors">
                  <Package className="h-6 w-6" />
                </Link>
                <Link to="/wishlist" className="text-gray-700 hover:text-primary transition-colors">
                  <Heart className="h-6 w-6" />
                </Link>
                <Link to="/notifications" className="relative text-gray-700 hover:text-primary transition-colors">
                  <Bell className="h-6 w-6" />
                  {unreadNotifications.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {unreadNotifications.length > 9 ? '9+' : unreadNotifications.length}
                    </span>
                  )}
                </Link>
                <Link to="/support" className="text-gray-700 hover:text-primary transition-colors">
                  Support
                </Link>
              </>
            )}
            {!isAdmin && (
              <Link to="/cart" className="relative text-gray-700 hover:text-primary transition-colors">
                <ShoppingCart className="h-6 w-6" />
                {isAuthenticated && cart?.data && cart.data.totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cart.data.totalItems}
                  </span>
                )}
              </Link>
            )}
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {isAdmin && (
                  <Link 
                    to="/admin/dashboard" 
                    className="text-gray-700 hover:text-primary transition-colors"
                    title="Admin Panel"
                  >
                    <Settings className="h-6 w-6" />
                  </Link>
                )}
                <Link to="/profile" className="text-gray-700 hover:text-primary transition-colors">
                  <User className="h-6 w-6" />
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login">
                  <Button variant="outline" size="sm">Login</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </div>
            )}
          </nav>
          {}
          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
        {}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-3 space-y-3">
              {}
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                  <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                </div>
              </form>
              {}
              <div className="space-y-2">
                <Link 
                  to="/products" 
                  className="block py-2 text-gray-700 hover:text-primary transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Products
                </Link>
                {isAuthenticated && !isAdmin && (
                  <>
                    <Link 
                      to="/orders" 
                      className="flex items-center space-x-2 py-2 text-gray-700 hover:text-primary transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Package className="h-5 w-5" />
                      <span>Orders</span>
                    </Link>
                    <Link 
                      to="/wishlist" 
                      className="flex items-center space-x-2 py-2 text-gray-700 hover:text-primary transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Heart className="h-5 w-5" />
                      <span>Wishlist</span>
                    </Link>
                    <Link 
                      to="/notifications" 
                      className="flex items-center space-x-2 py-2 text-gray-700 hover:text-primary transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Bell className="h-5 w-5" />
                      <span>Notifications</span>
                      {unreadNotifications.length > 0 && (
                        <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {unreadNotifications.length > 9 ? '9+' : unreadNotifications.length}
                        </span>
                      )}
                    </Link>
                    <Link 
                      to="/support" 
                      className="block py-2 text-gray-700 hover:text-primary transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Support
                    </Link>
                  </>
                )}
                {!isAdmin && (
                  <Link 
                    to="/cart" 
                    className="flex items-center space-x-2 py-2 text-gray-700 hover:text-primary transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <ShoppingCart className="h-5 w-5" />
                    <span>Cart</span>
                    {isAuthenticated && cart?.data && cart.data.totalItems > 0 && (
                      <span className="bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {cart.data.totalItems}
                      </span>
                    )}
                  </Link>
                )}
                {isAuthenticated ? (
                  <>
                    {isAdmin && (
                      <Link 
                        to="/admin/dashboard" 
                        className="flex items-center space-x-2 py-2 text-gray-700 hover:text-primary transition-colors"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Settings className="h-5 w-5" />
                        <span>Admin Panel</span>
                      </Link>
                    )}
                    <Link 
                      to="/profile" 
                      className="flex items-center space-x-2 py-2 text-gray-700 hover:text-primary transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <User className="h-5 w-5" />
                      <span>Profile</span>
                    </Link>
                    <div className="pt-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => {
                          handleLogout();
                          setIsMenuOpen(false);
                        }}
                        className="w-full"
                      >
                        Logout
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2 pt-2">
                    <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                      <Button variant="outline" size="sm" className="w-full">Login</Button>
                    </Link>
                    <Link to="/register" onClick={() => setIsMenuOpen(false)}>
                      <Button size="sm" className="w-full">Sign Up</Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
export default Header;
