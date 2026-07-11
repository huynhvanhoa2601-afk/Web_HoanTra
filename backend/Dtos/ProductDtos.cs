using System.ComponentModel.DataAnnotations;

namespace WebHoanTra.Api.Dtos
{
    public class CategoryCreateDto
    {
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;
    }

    public class ProductCreateDto
    {
        [Required]
        [MaxLength(255)]
        public string Name { get; set; } = string.Empty;

        [Required]
        public string Image { get; set; } = string.Empty;

        [Required]
        [Url]
        public string AffiliateLink { get; set; } = string.Empty;

        [Range(0, double.MaxValue)]
        public decimal Price { get; set; }

        [Range(0, double.MaxValue)]
        public decimal CommissionAmount { get; set; }

        [Range(0, 100)]
        public decimal CashbackPercent { get; set; } = 60m;

        [Required]
        public int CategoryId { get; set; }

        [MaxLength(20)]
        public string Status { get; set; } = "Active";
    }

    public class ProductDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Image { get; set; } = string.Empty;
        public string AffiliateLink { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public decimal CashbackAmount { get; set; }
        public decimal? CommissionAmount { get; set; }
        public decimal? CashbackPercent { get; set; }
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
