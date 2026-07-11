using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebHoanTra.Api.Data;
using WebHoanTra.Api.Dtos;
using WebHoanTra.Api.Models;

namespace WebHoanTra.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductController : ControllerBase
    {
        private readonly DataContext _context;

        public ProductController(DataContext context)
        {
            _context = context;
        }

        // ==================== PUBLIC / USER ENDPOINTS ====================

        [HttpGet]
        public async Task<IActionResult> GetProducts([FromQuery] int? categoryId, [FromQuery] string? search)
        {
            var isAdmin = User.IsInRole("Admin");
            var query = _context.Products.Include(p => p.Category).AsQueryable();

            // Users should only see active products
            if (!User.Identity?.IsAuthenticated == true || !User.IsInRole("Admin"))
            {
                query = query.Where(p => p.Status == "Active");
            }

            if (categoryId.HasValue)
            {
                query = query.Where(p => p.CategoryId == categoryId.Value);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(p => p.Name.ToLower().Contains(search.ToLower()));
            }

            var products = await query.Select(p => new ProductDto
            {
                Id = p.Id,
                Name = p.Name,
                Image = p.Image,
                AffiliateLink = p.AffiliateLink,
                Price = p.Price,
                CashbackAmount = p.CashbackAmount,
                CommissionAmount = isAdmin ? p.CommissionAmount : null,
                CashbackPercent = isAdmin ? p.CashbackPercent : null,
                CategoryId = p.CategoryId,
                CategoryName = p.Category != null ? p.Category.Name : string.Empty,
                Status = p.Status,
                CreatedAt = p.CreatedAt
            }).ToListAsync();

            return Ok(products);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetProduct(int id)
        {
            var product = await _context.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);
            if (product == null)
            {
                return NotFound(new { message = "Sản phẩm không tồn tại" });
            }

            var productDto = new ProductDto
            {
                Id = product.Id,
                Name = product.Name,
                Image = product.Image,
                AffiliateLink = product.AffiliateLink,
                Price = product.Price,
                CashbackAmount = product.CashbackAmount,
                CommissionAmount = User.IsInRole("Admin") ? product.CommissionAmount : null,
                CashbackPercent = User.IsInRole("Admin") ? product.CashbackPercent : null,
                CategoryId = product.CategoryId,
                CategoryName = product.Category != null ? product.Category.Name : string.Empty,
                Status = product.Status,
                CreatedAt = product.CreatedAt
            };

            return Ok(productDto);
        }

        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.Categories.ToListAsync();
            return Ok(categories);
        }

        // ==================== ADMIN ONLY ENDPOINTS ====================

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateProduct(ProductCreateDto model)
        {
            var category = await _context.Categories.FindAsync(model.CategoryId);
            if (category == null)
            {
                return BadRequest(new { message = "Danh mục không hợp lệ" });
            }

            var product = new Product
            {
                Name = model.Name,
                Image = model.Image,
                AffiliateLink = model.AffiliateLink,
                Price = model.Price,
                CommissionAmount = model.CommissionAmount,
                CashbackPercent = model.CashbackPercent,
                CashbackAmount = decimal.Round(model.CommissionAmount * model.CashbackPercent / 100m, 0, MidpointRounding.AwayFromZero),
                CategoryId = model.CategoryId,
                Status = model.Status
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return Ok(product);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(int id, ProductCreateDto model)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound(new { message = "Sản phẩm không tồn tại" });
            }

            var category = await _context.Categories.FindAsync(model.CategoryId);
            if (category == null)
            {
                return BadRequest(new { message = "Danh mục không hợp lệ" });
            }

            product.Name = model.Name;
            product.Image = model.Image;
            product.AffiliateLink = model.AffiliateLink;
            product.Price = model.Price;
            product.CommissionAmount = model.CommissionAmount;
            product.CashbackPercent = model.CashbackPercent;
            product.CashbackAmount = decimal.Round(model.CommissionAmount * model.CashbackPercent / 100m, 0, MidpointRounding.AwayFromZero);
            product.CategoryId = model.CategoryId;
            product.Status = model.Status;

            await _context.SaveChangesAsync();
            return Ok(product);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound(new { message = "Sản phẩm không tồn tại" });
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Xóa sản phẩm thành công" });
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("categories")]
        public async Task<IActionResult> CreateCategory(CategoryCreateDto model)
        {
            if (await _context.Categories.AnyAsync(c => c.Name.ToLower() == model.Name.ToLower()))
            {
                return BadRequest(new { message = "Danh mục đã tồn tại" });
            }

            var category = new Category { Name = model.Name };
            _context.Categories.Add(category);
            await _context.SaveChangesAsync();
            return Ok(category);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("categories/{id}")]
        public async Task<IActionResult> UpdateCategory(int id, CategoryCreateDto model)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
            {
                return NotFound(new { message = "Danh mục không tồn tại" });
            }

            category.Name = model.Name;
            await _context.SaveChangesAsync();
            return Ok(category);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("categories/{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
            {
                return NotFound(new { message = "Danh mục không tồn tại" });
            }

            if (await _context.Products.AnyAsync(p => p.CategoryId == id))
            {
                return BadRequest(new { message = "Không thể xóa danh mục đang chứa sản phẩm" });
            }

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Xóa danh mục thành công" });
        }
    }
}
