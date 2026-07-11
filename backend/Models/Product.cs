using System;
using System.ComponentModel.DataAnnotations;

namespace WebHoanTra.Api.Models
{
    public class Product
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(255)]
        public string Name { get; set; } = string.Empty;

        [Required]
        public string Image { get; set; } = string.Empty;

        [Required]
        public string AffiliateLink { get; set; } = string.Empty;

        public decimal Price { get; set; }

        [Range(typeof(decimal), "0", "79228162514264337593543950335")]
        public decimal CommissionAmount { get; set; }

        [Range(typeof(decimal), "0", "100")]
        public decimal CashbackPercent { get; set; } = 60m;

        public decimal CashbackAmount { get; set; }

        public int CategoryId { get; set; }
        public Category? Category { get; set; }

        [Required]
        [MaxLength(20)]
        public string Status { get; set; } = "Active"; // "Active", "Inactive"

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
