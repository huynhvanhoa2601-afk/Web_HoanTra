import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Check, X, User } from 'lucide-react';

interface Order {
  id: number;
  userId: number;
  userEmail: string;
  userFullname: string;
  productId: number;
  productName: string;
  productImage: string;
  price: number;
  cashback: number;
  originalAmount?: number;
  refundAmount?: number;
  status: string;
  clickTime: string;
  approvedAt: string | null;
}

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await API.get('/order/all');
      setOrders(res.data);
    } catch (err) {
      setError('Lỗi khi tải danh sách đơn hàng.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    if (!window.confirm('Xác nhận duyệt hoàn tiền đơn hàng này? Khách hàng sẽ được cộng tiền vào ví lập tức.')) return;
    setActionLoading(id);
    setError('');
    setSuccess('');
    try {
      const res = await API.post(`/order/approve/${id}`);
      setSuccess(res.data.message || 'Duyệt hoàn tiền thành công!');
      fetchOrders();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi duyệt đơn hàng.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: number) => {
    if (!window.confirm('Xác nhận từ chối đơn hàng này? Số tiền đang chờ duyệt sẽ bị trừ bỏ.')) return;
    setActionLoading(id);
    setError('');
    setSuccess('');
    try {
      const res = await API.post(`/order/reject/${id}`);
      setSuccess(res.data.message || 'Đã từ chối hoàn tiền.');
      fetchOrders();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi từ chối đơn hàng.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý đơn hàng Shopee</h1>
        <p className="text-sm text-slate-500">Đối chiếu với mã đơn hàng thực tế trên Shopee Affiliate Dashboard và duyệt hoàn tiền tại đây.</p>
      </div>

      {error && <div className="bg-rose-50 border border-rose-200 text-rose-600 p-3.5 rounded-xl text-xs font-semibold">{error}</div>}
      {success && <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3.5 rounded-xl text-xs font-semibold">{success}</div>}

      {/* Orders Table */}
      <div className="bg-white border border-slate-200/60 p-6 rounded-2xl shadow-lg">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-slate-400 text-sm">Đang tải danh sách đơn hàng...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 text-slate-400 text-sm">Chưa có dữ liệu đơn hàng nào.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse table-saas">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-xs">
                  <th className="pb-3 font-bold uppercase tracking-wider">Khách hàng</th>
                  <th className="pb-3 font-bold uppercase tracking-wider">Sản phẩm</th>
                  <th className="pb-3 font-bold uppercase tracking-wider">Giá sản phẩm</th>
                  <th className="pb-3 font-bold uppercase tracking-wider">Tiền cần hoàn</th>
                  <th className="pb-3 font-bold uppercase tracking-wider">Thời gian click</th>
                  <th className="pb-3 font-bold uppercase tracking-wider text-right">Trạng thái / Hành động</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-slate-100 text-slate-700">
                    {/* User Info */}
                    <td className="py-4 pr-3">
                      <div className="flex items-center gap-2.5">
                        <div className="bg-slate-100 p-2 rounded-xl text-slate-500 border border-slate-200/40">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-xs text-slate-800">{o.userFullname}</div>
                          <div className="text-slate-400 text-[10px] font-semibold">{o.userEmail}</div>
                        </div>
                      </div>
                    </td>

                    {/* Product Info */}
                    <td className="py-4 pr-4 max-w-[200px]">
                      <div className="font-bold truncate text-slate-850" title={o.productName}>{o.productName}</div>
                      <div className="text-slate-400 text-[10px] font-bold">ID Đơn: #{o.id}</div>
                    </td>

                    {/* Price and Cashback */}
                    <td className="py-4">
                      <div className="text-xs text-slate-400 font-semibold">{o.price.toLocaleString('vi-VN')}đ</div>
                    </td>

                    <td className="py-4 min-w-36">
                      <div className="text-sm font-extrabold text-emerald-600">{(o.refundAmount ?? o.cashback ?? 0).toLocaleString('vi-VN')} VNĐ</div>
                    </td>

                    {/* Click Time */}
                    <td className="py-4 text-slate-400 text-xs whitespace-nowrap font-medium">
                      {new Date(o.clickTime).toLocaleDateString('vi-VN')} <br />
                      {new Date(o.clickTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </td>

                    {/* Status & Action */}
                    <td className="py-4 text-right">
                      {o.status === 'Approved' ? (
                        <span className="inline-block text-emerald-600 bg-emerald-50 border border-emerald-200 text-[10px] px-2.5 py-1 rounded-full font-bold">Đã hoàn tiền</span>
                      ) : o.status === 'Rejected' ? (
                        <span className="inline-block text-rose-600 bg-rose-50 border border-rose-200 text-[10px] px-2.5 py-1 rounded-full font-bold">Bị từ chối</span>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleApprove(o.id)}
                            disabled={actionLoading !== null}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 transition btn-saas"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Duyệt
                          </button>
                          <button
                            onClick={() => handleReject(o.id)}
                            disabled={actionLoading !== null}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 transition btn-saas"
                          >
                            <X className="w-3.5 h-3.5" />
                            Từ chối
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
