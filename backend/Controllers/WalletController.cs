using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebHoanTra.Api.Data;
using WebHoanTra.Api.Dtos;
using WebHoanTra.Api.Models;
using WebHoanTra.Api.Services;

namespace WebHoanTra.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class WalletController : ControllerBase
    {
        private readonly DataContext _context;
        private readonly IEmailService _emailService;

        public WalletController(DataContext context, IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            return userIdClaim != null ? int.Parse(userIdClaim.Value) : 0;
        }

        // ==================== USER ENDPOINTS ====================

        [HttpGet("stats")]
        public async Task<IActionResult> GetWalletStats()
        {
            var userId = GetCurrentUserId();
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
            {
                return Unauthorized(new { message = "Người dùng không hợp lệ" });
            }

            return Ok(new
            {
                walletBalance = user.WalletBalance,
                pendingBalance = user.PendingBalance,
                totalWithdraw = user.TotalWithdraw
            });
        }

        [HttpGet("transactions")]
        public async Task<IActionResult> GetMyTransactions()
        {
            var userId = GetCurrentUserId();
            var transactions = await _context.WalletTransactions
                .Where(t => t.UserId == userId)
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();

            return Ok(transactions);
        }

        [HttpGet("my-withdrawals")]
        public async Task<IActionResult> GetMyWithdrawals()
        {
            var userId = GetCurrentUserId();
            var withdrawals = await _context.Withdrawals
                .Where(w => w.UserId == userId)
                .OrderByDescending(w => w.CreatedAt)
                .ToListAsync();

            return Ok(withdrawals);
        }

        [HttpPost("withdraw")]
        public async Task<IActionResult> RequestWithdraw(WithdrawRequestDto model)
        {
            var userId = GetCurrentUserId();
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
            {
                return Unauthorized(new { message = "Người dùng không hợp lệ" });
            }

            // Calculate active pending withdrawals
            var pendingWithdrawTotal = await _context.Withdrawals
                .Where(w => w.UserId == userId && w.Status == "Pending")
                .SumAsync(w => w.Amount);

            var availableBalance = user.WalletBalance - pendingWithdrawTotal;

            if (model.Amount > availableBalance)
            {
                return BadRequest(new { message = $"Số dư khả dụng không đủ. Bạn chỉ có thể rút tối đa {availableBalance:N0}đ (Đang có {pendingWithdrawTotal:N0}đ yêu cầu rút đang xử lý)." });
            }

            var withdrawal = new Withdrawal
            {
                UserId = userId,
                BankName = model.BankName,
                AccountName = model.AccountName,
                AccountNumber = model.AccountNumber,
                Amount = model.Amount,
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            _context.Withdrawals.Add(withdrawal);
            await _context.SaveChangesAsync();

            // Notify Admin by Email
            var adminEmails = await _context.Users
                .Where(u => u.Role == "Admin")
                .Select(u => u.Email)
                .ToListAsync();

            var emailBody = $@"
                <h3>Yêu Cầu Rút Tiền Mới</h3>
                <p>Khách hàng: <b>{user.Fullname}</b> ({user.Email})</p>
                <p>Số tiền yêu cầu: <b>{model.Amount:N0} VNĐ</b></p>
                <p>Thông tin ngân hàng:</p>
                <ul>
                    <li>Ngân hàng: {model.BankName}</li>
                    <li>Số tài khoản: {model.AccountNumber}</li>
                    <li>Tên chủ tài khoản: {model.AccountName}</li>
                </ul>
                <p>Vui lòng đăng nhập hệ thống Admin để thực hiện chuyển khoản và xác nhận thanh toán.</p>";

            foreach (var adminEmail in adminEmails)
            {
                await _emailService.SendEmailAsync(adminEmail, $"[WebHoanTra] Yêu cầu rút tiền từ {user.Fullname} ({model.Amount:N0}đ)", emailBody);
            }

            // Fallback for development if no admin exists yet
            if (!adminEmails.Any())
            {
                await _emailService.SendEmailAsync("admin@hoantra.com", $"[WebHoanTra] Yêu cầu rút tiền từ {user.Fullname} ({model.Amount:N0}đ)", emailBody);
            }

            return Ok(new { message = "Gửi yêu cầu rút tiền thành công, đang chờ Admin duyệt", withdrawalId = withdrawal.Id });
        }

        // ==================== ADMIN ONLY ENDPOINTS ====================

        [Authorize(Roles = "Admin")]
        [HttpGet("withdrawals/all")]
        public async Task<IActionResult> GetAllWithdrawals()
        {
            var withdrawals = await _context.Withdrawals
                .Include(w => w.User)
                .OrderByDescending(w => w.CreatedAt)
                .Select(w => new WithdrawalDto
                {
                    Id = w.Id,
                    UserId = w.UserId,
                    UserEmail = w.User != null ? w.User.Email : string.Empty,
                    UserFullname = w.User != null ? w.User.Fullname : string.Empty,
                    UserPhone = w.User != null ? w.User.Phone : string.Empty,
                    BankName = w.BankName,
                    AccountName = w.AccountName,
                    AccountNumber = w.AccountNumber,
                    Amount = w.Amount,
                    Status = w.Status,
                    CreatedAt = w.CreatedAt
                })
                .ToListAsync();

            return Ok(withdrawals);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("withdrawals/approve/{id}")]
        public async Task<IActionResult> ApproveWithdrawal(int id)
        {
            var withdrawal = await _context.Withdrawals
                .Include(w => w.User)
                .FirstOrDefaultAsync(w => w.Id == id);

            if (withdrawal == null)
            {
                return NotFound(new { message = "Yêu cầu rút tiền không tồn tại" });
            }

            if (withdrawal.Status != "Pending")
            {
                return BadRequest(new { message = "Yêu cầu rút tiền này đã được duyệt hoặc từ chối" });
            }

            var user = withdrawal.User;
            if (user == null)
            {
                return BadRequest(new { message = "Không tìm thấy thông tin khách hàng" });
            }

            if (user.WalletBalance < withdrawal.Amount)
            {
                return BadRequest(new { message = "Số dư ví khách hàng không đủ để thực hiện yêu cầu rút tiền này" });
            }

            // Deduct balance and approve
            user.WalletBalance -= withdrawal.Amount;
            user.TotalWithdraw += withdrawal.Amount;
            withdrawal.Status = "Approved";

            // Log wallet transaction
            var transaction = new WalletTransaction
            {
                UserId = user.Id,
                Type = "Withdrawal",
                Amount = -withdrawal.Amount,
                Description = $"Rút tiền về {withdrawal.BankName} ({withdrawal.AccountNumber}) - {withdrawal.AccountName}",
                CreatedAt = DateTime.UtcNow
            };

            _context.WalletTransactions.Add(transaction);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xác nhận đã thanh toán thành công, số dư ví đã được trừ" });
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("withdrawals/reject/{id}")]
        public async Task<IActionResult> RejectWithdrawal(int id)
        {
            var withdrawal = await _context.Withdrawals.FindAsync(id);
            if (withdrawal == null)
            {
                return NotFound(new { message = "Yêu cầu rút tiền không tồn tại" });
            }

            if (withdrawal.Status != "Pending")
            {
                return BadRequest(new { message = "Yêu cầu rút tiền này đã được duyệt hoặc từ chối" });
            }

            withdrawal.Status = "Rejected";
            await _context.SaveChangesAsync();

            return Ok(new { message = "Từ chối yêu cầu rút tiền thành công" });
        }
    }
}
