using System.ComponentModel.DataAnnotations;
using WetTrades.Context.Shared;

namespace WetTrades.Context.Model
{
    public class Responsibility : PrimaryModel
    {
        public string name { get; set; } = string.Empty;
        public string? description { get; set; }
        public string? category { get; set; }
        public DateTime createdAt { get; set; } = DateTime.UtcNow;
        public DateTime updatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        public virtual ICollection<SubcontractResponsibility> subcontractResponsibilities { get; set; } = new List<SubcontractResponsibility>();
    }
}