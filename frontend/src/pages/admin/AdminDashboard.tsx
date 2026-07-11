import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Users, ShoppingBag, ListOrdered, Landmark, DollarSign, ArrowUpRight, TrendingUp, Percent } from 'lucide-react';

interface Stats {
  totalUsers: number;
  totalProducts: number;
  pendingOrders: number;
  totalCashbackApproved: number;
  pendingWithdrawals: number;
  totalAffiliateRevenue: number;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await API.get('/admin/stats');
      setStats(res.data);
    } catch (err) {
      console.error('Lỗi khi tải thống kê', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-slate-400 text-sm">Đang tải thống kê admin...</span>
      </div>
    );
  }

  const statCards = [
    { title: 'Tổng người dùng', value: stats.totalUsers, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50 border border-blue-100/50' },
    { title: 'Sản phẩm hoàn tiền', value: stats.totalProducts, icon: ShoppingBag, color: 'text-emerald-600', bg: 'bg-emerald-50 border border-emerald-100/50' },
    { title: 'Đơn hàng chờ duyệt', value: stats.pendingOrders, icon: ListOrdered, color: 'text-amber-600', bg: 'bg-amber-50 border border-amber-100/50' },
    { title: 'Tổng tiền đã hoàn', value: `${stats.totalCashbackApproved.toLocaleString('vi-VN')}đ`, icon: Landmark, color: 'text-orange-600', bg: 'bg-orange-50 border border-orange-100/50' },
    { title: 'Yêu cầu rút tiền', value: stats.pendingWithdrawals, icon: ArrowUpRight, color: 'text-purple-600', bg: 'bg-purple-50 border border-purple-100/50' },
    { title: 'Doanh thu Affiliate', value: `${stats.totalAffiliateRevenue.toLocaleString('vi-VN')}đ`, icon: DollarSign, color: 'text-yellow-600', bg: 'bg-yellow-50 border border-yellow-100/50' },
  ];

  // Calculate profit margin percentage
  const payoutPercentage = stats.totalAffiliateRevenue > 0 
    ? Math.round((stats.totalCashbackApproved / stats.totalAffiliateRevenue) * 100)
    : 0;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Dashboard Quản trị</h1>
        <p className="text-sm text-slate-500">Phân tích số liệu thực tế và hiệu năng của hệ thống hoàn tiền Shopee.</p>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white border border-slate-200/60 p-6 rounded-2xl flex items-center justify-between shadow-soft">
              <div className="space-y-1">
                <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">{card.title}</span>
                <div className="text-2xl font-black text-slate-850">{card.value}</div>
              </div>
              <div className={`${card.bg} ${card.color} p-2.5 rounded-xl`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress visual metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/60 p-6 rounded-2xl shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
              <Percent className="w-4 h-4 text-blue-500" />
              Tỷ lệ chi trả hoàn tiền / Doanh thu
            </h4>
            <span className="text-sm font-extrabold text-blue-600">{payoutPercentage}%</span>
          </div>
          <div className="bg-slate-100 h-2.5 w-full rounded-full overflow-hidden">
            <div 
              className="bg-blue-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(payoutPercentage, 100)}%` }}
            ></div>
          </div>
          <div className="text-slate-400 text-[11px] leading-relaxed font-semibold">
            Biểu đồ thể hiện phần trăm hoa hồng Shopee được dùng để trả lại cho khách hàng. Biên độ an toàn lý tưởng là dưới 80% để đảm bảo hệ thống có lợi nhuận.
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 p-6 rounded-2xl shadow-soft space-y-4">
          <h3 className="text-slate-800 font-bold text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            Vận hành hệ thống
          </h3>
          <ul className="text-xs text-slate-500 space-y-2 list-disc list-inside leading-relaxed font-semibold">
            <li>Duyệt hoàn tiền cho khách dựa trên đối soát thực tế tại Shopee Affiliate Dashboard.</li>
            <li>Khi khách yêu cầu rút tiền mặt, chuyển khoản thủ công theo đúng STK ngân hàng hiển thị ở mục Rút tiền, rồi bấm xác nhận đã thanh toán.</li>
            <li>Có thể cộng/trừ tiền thủ công tại mục Quản lý người dùng cho các trường hợp đặc biệt.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
