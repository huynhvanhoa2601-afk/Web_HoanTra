using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebHoanTra.Api.Data;
using WebHoanTra.Api.Dtos;
using WebHoanTra.Api.Models;
using WebHoanTra.Api.Services;

namespace WebHoanTra.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly DataContext _context;
        private readonly IAuthService _authService;

        public AuthController(DataContext context, IAuthService authService)
        {
            _context = context;
            _authService = authService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto model)
        {
            if (await _context.Users.AnyAsync(u => u.Email.ToLower() == model.Email.ToLower()))
            {
                return BadRequest(new { message = "Email đã được sử dụng bởi tài khoản khác" });
            }

            // Assign the first registered user as Admin for ease of setup
            var isFirstUser = !await _context.Users.AnyAsync();
            var role = isFirstUser ? "Admin" : "User";

            var user = new User
            {
                Fullname = model.Fullname,
                Email = model.Email,
                Phone = model.Phone,
                Password = _authService.HashPassword(model.Password),
                Role = role
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đăng ký thành công", role = user.Role });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto model)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == model.Email.ToLower());
            if (user == null || !_authService.VerifyPassword(model.Password, user.Password))
            {
                return BadRequest(new { message = "Email hoặc mật khẩu không chính xác" });
            }

            var token = _authService.GenerateJwtToken(user);

            var userDto = new UserDto
            {
                Id = user.Id,
                Fullname = user.Fullname,
                Email = user.Email,
                Phone = user.Phone,
                WalletBalance = user.WalletBalance,
                PendingBalance = user.PendingBalance,
                TotalWithdraw = user.TotalWithdraw,
                Role = user.Role
            };

            return Ok(new LoginResponseDto
            {
                Token = token,
                User = userDto
            });
        }
    }
}
