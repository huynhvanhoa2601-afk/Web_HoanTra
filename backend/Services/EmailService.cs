using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace WebHoanTra.Api.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string subject, string body);
    }

    public class EmailService : IEmailService
    {
        private readonly ILogger<EmailService> _logger;
        private readonly IConfiguration _config;

        public EmailService(ILogger<EmailService> logger, IConfiguration config)
        {
            _logger = logger;
            _config = config;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string body)
        {
            // Log to Console/Logger
            _logger.LogInformation("MOCK EMAIL SENT TO: {ToEmail}\nSUBJECT: {Subject}\nBODY:\n{Body}", toEmail, subject, body);

            // Write mock email to a file for development inspection
            try
            {
                var logsDirectory = Path.Combine(Directory.GetCurrentDirectory(), "logs");
                if (!Directory.Exists(logsDirectory))
                {
                    Directory.CreateDirectory(logsDirectory);
                }

                var emailLogFile = Path.Combine(logsDirectory, "sent_emails.log");
                var logContent = $"[{DateTime.Now:yyyy-MM-dd HH:mm:ss}] TO: {toEmail}\nSUBJECT: {subject}\nBODY:\n{body}\n==================================================\n\n";
                
                await File.AppendAllTextAsync(emailLogFile, logContent);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to write mock email to sent_emails.log");
            }

            await Task.CompletedTask;
        }
    }
}
