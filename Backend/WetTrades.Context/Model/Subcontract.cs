using System.ComponentModel.DataAnnotations;
using WetTrades.Context.Shared;

namespace WetTrades.Context.Model
{
    public class Subcontract : PrimaryModel
    {
        public int? parentSubcontractId { get; set; }
        public int? projectId { get; set; }
        public int? subcontractorId { get; set; }
        public string? contractNumber { get; set; }
        public decimal? totalValue { get; set; }
        public DateTime? startDate { get; set; }
        public DateTime? endDate { get; set; }
        public DateTime? dateOfIssuing { get; set; }
        public string? description { get; set; }
        public string contractType { get; set; } = "subcontract";
        public string? addendumNumber { get; set; }
        public string? pdfUrl { get; set; }
        public DateTime createdAt { get; set; } = DateTime.UtcNow;
        public DateTime updatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        public virtual Project? project { get; set; }
        public virtual Subcontractor? subcontractor { get; set; }
        public virtual Subcontract? parentSubcontract { get; set; }
        public virtual ICollection<Subcontract> childSubcontracts { get; set; } = new List<Subcontract>();
        public virtual ICollection<SubcontractTradeItem> subcontractTradeItems { get; set; } = new List<SubcontractTradeItem>();
        public virtual ICollection<SubcontractResponsibility> subcontractResponsibilities { get; set; } = new List<SubcontractResponsibility>();
    }
}