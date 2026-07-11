import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wallet, LogOut, ShieldAlert, ShoppingBag, History } from 'lucide-react';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { items } = useCart();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-50 px-4 py-3.5 sm:px-6 shadow-sm shadow-slate-100">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 text-lg font-bold text-slate-900 tracking-tight transition hover:opacity-90">
          <div className="bg-blue-600 p-1.5 rounded-lg text-white shadow-md shadow-blue-500/10">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <span>Cashback<span className="text-blue-600">Shopee</span></span>
        </Link>

        {/* Links & Auth Section */}
        <div className="flex items-center gap-4">
          <Link to="/" className="text-slate-600 hover:text-slate-900 transition font-semibold text-sm hidden sm:block relative group py-1">
            Trang chủ
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-200 group-hover:w-full"></span>
          </Link>

          {isAuthenticated ? (
            <>
              {/* Wallet Balances */}
              <Link 
                to="/wallet" 
                className="flex items-center gap-2.5 bg-slate-100/90 hover:bg-slate-200/80 px-3.5 py-1.5 rounded-full border border-slate-200/40 transition cursor-pointer text-sm"
              >
                <div className="flex items-center gap-1.5 text-blue-600 font-bold">
                  <Wallet className="w-4 h-4" />
                  <span>{user?.walletBalance.toLocaleString('vi-VN')}đ</span>
                </div>
                <div className="w-[1px] h-3.5 bg-slate-300"></div>
                <div className="text-slate-500 text-xs">
                  Chờ duyệt: <span className="text-orange-500 font-bold">{user?.pendingBalance.toLocaleString('vi-VN')}đ</span>
                </div>
              </Link>

              {/* Action Buttons */}
              <Link to="/my-orders" className="text-slate-500 hover:text-slate-900 p-2 rounded-xl hover:bg-slate-100 transition relative group" title="Đơn hàng của tôi">
                <History className="w-5 h-5" />
                <span className="absolute bottom-[-32px] left-1/2 transform -translate-x-1/2 bg-slate-900 text-[10px] text-white px-2.5 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition duration-150 whitespace-nowrap">Đơn hàng</span>
              </Link>
              <Link to="/cart" className="text-slate-500 hover:text-slate-900 p-2 rounded-xl hover:bg-slate-100 transition relative" title="Giỏ hàng">
                <ShoppingCart className="w-5 h-5" />
                {items.length > 0 && <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[9px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center">{items.length}</span>}
              </Link>

              {isAdmin && (
                <Link to="/admin" className="flex items-center gap-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs font-bold px-3 py-1.5 rounded-lg transition btn-saas">
                  <ShieldAlert className="w-4 h-4 text-red-500" />
                  <span className="hidden md:inline">Quản trị</span>
                </Link>
              )}

              {/* User logout section */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <span className="text-slate-700 text-sm font-semibold hidden md:inline max-w-[120px] truncate">
                  {user?.fullname}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-slate-400 hover:text-rose-600 p-2 rounded-xl hover:bg-slate-100 transition"
                  title="Đăng xuất"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-slate-600 hover:text-slate-900 transition font-semibold text-sm px-3 py-1.5 rounded-xl hover:bg-slate-100"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/10 transition btn-saas"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
