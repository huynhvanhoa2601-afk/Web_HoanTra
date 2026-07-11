import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, ListOrdered, Landmark, Users, ArrowLeft, Shield } from 'lucide-react';

const AdminLayout: React.FC = () => {
  const location = useLocation();

  const menuItems = [
    { path: '/admin', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/products', name: 'Quản lý sản phẩm', icon: ShoppingCart },
    { path: '/admin/orders', name: 'Quản lý đơn hàng', icon: ListOrdered },
    { path: '/admin/withdrawals', name: 'Yêu cầu rút tiền', icon: Landmark },
    { path: '/admin/users', name: 'Quản lý người dùng', icon: Users },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC] text-slate-800">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200/60 shrink-0 flex flex-col justify-between py-6 px-4 shadow-sm shadow-slate-100">
        <div className="space-y-8">
          {/* Brand Header */}
          <div className="flex items-center gap-2.5 px-2 text-blue-600 font-extrabold text-base uppercase tracking-wider">
            <Shield className="w-5 h-5 shrink-0 text-blue-500 fill-blue-500/10" />
            <span>Admin Portal</span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition btn-saas ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/15'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Back to Home Link */}
        <div className="pt-6 border-t border-slate-100">
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-slate-700 font-semibold transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Về trang khách</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-10">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
