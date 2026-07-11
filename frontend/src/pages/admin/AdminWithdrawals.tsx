import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { User } from 'lucide-react';

interface Withdrawal {
  id: number;
  userId: number;
  userEmail: string;
  userFullname: string;
  userPhone: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  amount: number;
  status: string;
  createdAt: string;
}

const AdminWithdrawals: React.FC = () => {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const fetchWithdrawals = async () => {
    setLoading(true);
    try {
      const res = await API.get('/wallet/withdrawals/all');
      setWithdrawals(res.data);
    } catch (err) {
      setError('Lỗi khi tải danh sách yêu cầu rút tiền.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    if (!window.confirm('Xác nhận đã chuyển khoản ngân hàng thành công? Tài khoản ví của khách hàng sẽ bị trừ tiền ngay lập tức.')) return;
    setActionLoading(id);
    setError('');
    setSuccess('');
    try {
      const res = await API.post(`/wallet/withdrawals/approve/${id}`);
      setSuccess(res.data.message || 'Xác nhận thanh toán thành công!');
      fetchWithdrawals();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi xác nhận thanh toán.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: number) => {
    if (!window.confirm('Xác nhận từ chối yêu cầu rút tiền này?')) return;
    setActionLoading(id);
    setError('');
    setSuccess('');
    try {
      const res = await API.post(`/wallet/withdrawals/reject/${id}`);
      setSuccess(res.data.message || 'Đã từ chối yêu cầu rút tiền.');
      fetchWithdrawals();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi từ chối yêu cầu.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Yêu cầu rút tiền</h1>
        <p className="text-sm text-slate-500">Xem thông tin chủ tài khoản nhận hoàn tiền, chuyển khoản ngân hàng thủ công và bấm xác nhận hoàn thành.</p>
      </div>

      {error && <div className="bg-rose-50 border border-rose-200 text-rose-600 p-3.5 rounded-xl text-xs font-semibold">{error}</div>}
      {success && <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3.5 rounded-xl text-xs font-semibold">{success}</div>}

      {/* Withdrawals Table */}
      <div className="bg-white border border-slate-200/60 p-6 rounded-2xl shadow-lg">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-slate-400 text-sm">Đang tải lịch sử rút tiền...</span>
          </div>
        ) : withdrawals.length === 0 ? (
          <div className="text-center py-20 text-slate-400 text-sm">Chưa có yêu cầu rút tiền nào.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse table-saas">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-xs">
                  <th className="pb-3 font-bold uppercase tracking-wider">Khách hàng</th>
                  <th className="pb-3 font-bold uppercase tracking-wider">Tài khoản ngân hàng nhận</th>
                  <th className="pb-3 font-bold uppercase tracking-wider">Số tiền</th>
                  <th className="pb-3 font-bold uppercase tracking-wider">Thời gian</th>
                  <th className="pb-3 font-bold uppercase tracking-wider text-right">Trạng thái / Hành động</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map((w) => (
                  <tr key={w.id} className="border-b border-slate-100 text-slate-700">
                    {/* User */}
                    <td className="py-4 pr-3">
                      <div className="flex items-center gap-2.5">
                        <div className="bg-slate-100 p-2 rounded-xl text-slate-500 border border-slate-200/40">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-xs text-slate-800">{w.userFullname}</div>
                          <div className="text-slate-400 text-[10px] font-semibold">{w.userPhone}</div>
                        </div>
                      </div>
                    </td>

                    {/* Bank Account Details */}
                    <td className="py-4 pr-4">
                      <div className="font-bold text-slate-800 text-xs">{w.bankName}</div>
                      <div className="text-slate-600 text-xs font-bold font-mono">{w.accountNumber}</div>
                      <div className="text-slate-400 text-[10px] uppercase font-bold">{w.accountName}</div>
                    </td>

                    {/* Amount */}
                    <td className="py-4 font-extrabold text-sm text-slate-800">
                      {w.amount.toLocaleString('vi-VN')}đ
                    </td>

                    {/* CreatedAt */}
                    <td className="py-4 text-slate-400 text-xs whitespace-nowrap font-medium">
                      {new Date(w.createdAt).toLocaleDateString('vi-VN')} <br />
                      {new Date(w.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </td>

                    {/* Status / Action */}
                    <td className="py-4 text-right">
                      {w.status === 'Approved' ? (
                        <span className="inline-block text-emerald-600 bg-emerald-50 border border-emerald-200 text-[10px] px-2.5 py-1 rounded-full font-bold">Đã thanh toán</span>
                      ) : w.status === 'Rejected' ? (
                        <span className="inline-block text-rose-600 bg-rose-50 border border-rose-200 text-[10px] px-2.5 py-1 rounded-full font-bold">Từ chối</span>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleApprove(w.id)}
                            disabled={actionLoading !== null}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200 text-xs font-bold px-3 py-1.5 rounded-xl transition btn-saas"
                          >
                            Đã chuyển khoản
                          </button>
                          <button
                            onClick={() => handleReject(w.id)}
                            disabled={actionLoading !== null}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold px-3 py-1.5 rounded-xl transition btn-saas"
                          >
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

export default AdminWithdrawals;
