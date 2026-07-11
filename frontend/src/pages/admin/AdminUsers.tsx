import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { DollarSign, ShieldAlert, Award, User, ArrowUpRight, ArrowDownLeft, X, Save } from 'lucide-react';

interface Member {
  id: number;
  fullname: string;
  email: string;
  phone: string;
  role: string;
  walletBalance: number;
  pendingBalance: number;
  totalWithdraw: number;
  createdAt: string;
}

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Wallet adjustment states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Member | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustDescription, setAdjustDescription] = useState('');
  const [adjustType, setAdjustType] = useState<'Add' | 'Subtract'>('Add');
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await API.get('/admin/users');
      setUsers(res.data);
    } catch (err) {
      setError('Lỗi khi tải danh sách người dùng.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (user: Member) => {
    setSelectedUser(user);
    setAdjustAmount('');
    setAdjustDescription('');
    setAdjustType('Add');
    setIsModalOpen(true);
    setError('');
    setSuccess('');
  };

  const handleWalletAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setModalLoading(true);
    setError('');
    setSuccess('');

    const amountNum = parseFloat(adjustAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Vui lòng nhập số tiền lớn hơn 0.');
      setModalLoading(false);
      return;
    }

    const payload = {
      userId: selectedUser.id,
      amount: adjustType === 'Add' ? amountNum : -amountNum,
      description: adjustDescription.trim() || (adjustType === 'Add' ? 'Cộng tiền thủ công bởi Admin' : 'Trừ tiền thủ công bởi Admin')
    };

    try {
      const res = await API.post('/admin/wallet/adjust', payload);
      setSuccess(res.data.message || 'Điều chỉnh ví thành công!');
      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi điều chỉnh số dư ví.');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý người dùng</h1>
        <p className="text-sm text-slate-500">Xem danh sách thành viên trên hệ thống và nạp/trừ số dư ví thủ công.</p>
      </div>

      {error && <div className="bg-rose-50 border border-rose-200 text-rose-600 p-3.5 rounded-xl text-xs font-semibold">{error}</div>}
      {success && <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3.5 rounded-xl text-xs font-semibold">{success}</div>}

      {/* Users Table */}
      <div className="bg-white border border-slate-200/60 p-6 rounded-2xl shadow-lg">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-slate-400 text-sm">Đang tải danh sách thành viên...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-20 text-slate-400 text-sm">Không tìm thấy người dùng nào.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse table-saas">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-xs">
                  <th className="pb-3 font-bold uppercase tracking-wider">Thành viên</th>
                  <th className="pb-3 font-bold uppercase tracking-wider">Liên hệ</th>
                  <th className="pb-3 font-bold uppercase tracking-wider">Số dư ví</th>
                  <th className="pb-3 font-bold uppercase tracking-wider">Đang chờ duyệt</th>
                  <th className="pb-3 font-bold uppercase tracking-wider">Tổng rút</th>
                  <th className="pb-3 font-bold uppercase tracking-wider text-right">Ví tiền</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100 text-slate-700">
                    {/* User Info */}
                    <td className="py-4 pr-3">
                      <div className="flex items-center gap-2.5">
                        <div className="bg-slate-100 p-2 rounded-xl text-slate-500 border border-slate-200/40">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                            {u.fullname}
                            {u.role === 'Admin' && (
                              <span className="text-[9px] bg-blue-50 border border-blue-200 text-blue-600 px-2 py-0.5 rounded-full font-bold">Admin</span>
                            )}
                          </div>
                          <div className="text-slate-400 text-[10px] font-semibold">{u.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Contact info */}
                    <td className="py-4 text-xs font-semibold text-slate-500">
                      {u.phone}
                    </td>

                    {/* Balance */}
                    <td className="py-4 font-extrabold text-blue-600">
                      {u.walletBalance.toLocaleString('vi-VN')}đ
                    </td>

                    {/* Pending Balance */}
                    <td className="py-4 font-bold text-orange-500">
                      {u.pendingBalance.toLocaleString('vi-VN')}đ
                    </td>

                    {/* Total Withdraw */}
                    <td className="py-4 font-bold text-slate-500">
                      {u.totalWithdraw.toLocaleString('vi-VN')}đ
                    </td>

                    {/* Wallet adjustment action button */}
                    <td className="py-4 text-right">
                      <button
                        onClick={() => handleOpenModal(u)}
                        className="bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-600 text-xs font-bold px-3 py-1.5 rounded-xl transition btn-saas"
                      >
                        Nạp/Rút
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Adjust Wallet Modal Dialog */}
      {isModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-2xl max-w-md w-full scale-100 transition duration-300 relative">
            
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="space-y-1 mb-5">
              <h3 className="text-slate-800 font-bold text-lg flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-blue-500" />
                Điều chỉnh số dư ví
              </h3>
              <p className="text-slate-500 text-xs font-medium">
                Tài khoản: <strong className="text-slate-700">{selectedUser.fullname}</strong> ({selectedUser.email})
              </p>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleWalletAdjustSubmit} className="space-y-4">
              {/* Type Select (Add / Subtract) */}
              <div>
                <label className="block text-slate-500 text-xs font-bold mb-2">Loại điều chỉnh</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAdjustType('Add')}
                    className={`py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                      adjustType === 'Add'
                        ? 'bg-emerald-50 border-emerald-250 text-emerald-600 font-extrabold'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    Cộng tiền (Nạp)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType('Subtract')}
                    className={`py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                      adjustType === 'Subtract'
                        ? 'bg-rose-50 border-rose-250 text-rose-600 font-extrabold'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <ArrowDownLeft className="w-4 h-4" />
                    Trừ tiền (Rút)
                  </button>
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-slate-500 text-xs font-bold mb-1.5">Số tiền điều chỉnh (VNĐ)</label>
                <input
                  type="number"
                  required
                  placeholder="Nhập số tiền"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-slate-500 text-xs font-bold mb-1.5">Lý do điều chỉnh (Hiển thị lịch sử ví)</label>
                <textarea
                  placeholder="Nhập lý do điều chỉnh..."
                  value={adjustDescription}
                  onChange={(e) => setAdjustDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-4 justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold px-4 py-2.5 rounded-xl transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/10 transition flex items-center gap-1.5 btn-saas"
                >
                  <Save className="w-4 h-4" />
                  Xác nhận
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
