using System;
using System.Collections.Generic;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi; // Root namespace for Microsoft.OpenApi v2.0.0
using Scalar.AspNetCore;
using WebHoanTra.Api.Data;
using WebHoanTra.Api.Services;
using WebHoanTra.Api.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// Configure SQLite DbContext
builder.Services.AddDbContext<DataContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

// Configure CORS. Production origins are provided through environment variables.
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
if (builder.Environment.IsProduction() && allowedOrigins.Length == 0)
{
    throw new InvalidOperationException("Cors:AllowedOrigins must be configured in Production.");
}

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Configure Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IEmailService, EmailService>();

// Configure JWT Authentication
var jwtKey = builder.Configuration["Jwt:Key"];
if (string.IsNullOrWhiteSpace(jwtKey) ||
    (builder.Environment.IsProduction() && jwtKey.Contains("CHANGE_ME", StringComparison.Ordinal)))
{
    throw new InvalidOperationException("Jwt:Key must be supplied as a secure environment variable in Production.");
}
var key = Encoding.ASCII.GetBytes(jwtKey);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "WebHoanTraApi",
        ValidateAudience = true,
        ValidAudience = builder.Configuration["Jwt:Audience"] ?? "WebHoanTraClient",
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
});

// Configure Native OpenAPI for .NET 10 with JWT Security support
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer((document, context, cancellationToken) =>
    {
        document.Info.Title = "Web Hoan Tra Shopee Affiliate API";
        document.Info.Version = "v1";
        document.Info.Description = "API hệ thống hoàn tiền Shopee Affiliate";

        var securityScheme = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Nhập mã JWT token để truy cập các API cần xác thực"
        };

        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
        document.Components.SecuritySchemes["Bearer"] = securityScheme;

        var requirement = new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] = new List<string>()
        };

        document.Security ??= new List<OpenApiSecurityRequirement>();
        document.Security.Add(requirement);

        return Task.CompletedTask;
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(options =>
    {
        options.WithTitle("Web Hoan Tra API Docs")
               .WithTheme(ScalarTheme.Purple)
               .WithDefaultHttpClient(ScalarTarget.JavaScript, ScalarClient.Axios);
    });
}

app.UseCors("Frontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapGet("/health", () => Results.Ok(new { status = "ok" })).AllowAnonymous();

// Seed Database
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<DataContext>();
    context.Database.Migrate();
    if (!context.Categories.Any())
    {
        var categories = new List<Category>
        {
            new Category { Name = "Thời trang Nam/Nữ" },
            new Category { Name = "Thiết bị Điện tử" },
            new Category { Name = "Nhà cửa & Đời sống" },
            new Category { Name = "Sức khỏe & Sắc đẹp" }
        };
        context.Categories.AddRange(categories);
        context.SaveChanges();

        if (!context.Products.Any())
        {
            var products = new List<Product>
            {
                new Product
                {
                    Name = "Áo Khoác Nam Bomber Nhung Tăm Trần Bông Cao Cấp",
                    Image = "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&auto=format&fit=crop&q=60",
                    AffiliateLink = "https://shope.ee/bomber-jacket-mock-link",
                    Price = 350000m,
                    CashbackAmount = 25000m,
                    CategoryId = categories[0].Id,
                    Status = "Active"
                },
                new Product
                {
                    Name = "Tai Nghe Không Dây Bluetooth 5.3 Chống Ồn ANC Cực Đỉnh",
                    Image = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60",
                    AffiliateLink = "https://shope.ee/bluetooth-headphones-mock-link",
                    Price = 590000m,
                    CashbackAmount = 45000m,
                    CategoryId = categories[1].Id,
                    Status = "Active"
                },
                new Product
                {
                    Name = "Bình Giữ Nhiệt Lõi Inox 316 Cao Cấp 1000ml",
                    Image = "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&auto=format&fit=crop&q=60",
                    AffiliateLink = "https://shope.ee/thermos-flask-mock-link",
                    Price = 180000m,
                    CashbackAmount = 15000m,
                    CategoryId = categories[2].Id,
                    Status = "Active"
                },
                new Product
                {
                    Name = "Son Kem Lì Siêu Mịn Môi Hàn Quốc Chính Hãng",
                    Image = "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&auto=format&fit=crop&q=60",
                    AffiliateLink = "https://shope.ee/lipstick-mock-link",
                    Price = 220000m,
                    CashbackAmount = 18000m,
                    CategoryId = categories[3].Id,
                    Status = "Active"
                }
            };
            context.Products.AddRange(products);
        }
    }

    // Seed Admin User
    if (!context.Users.Any(u => u.Email == "huynhvanhoa2601@gmail.com"))
    {
        var authService = scope.ServiceProvider.GetRequiredService<IAuthService>();
        var adminUser = new User
        {
            Fullname = "Huỳnh Văn Hòa",
            Email = "huynhvanhoa2601@gmail.com",
            Phone = "0900000000",
            Password = authService.HashPassword("123456"),
            Role = "Admin",
            CreatedAt = DateTime.UtcNow
        };
        context.Users.Add(adminUser);
        context.SaveChanges();
    }
}

app.Run();
