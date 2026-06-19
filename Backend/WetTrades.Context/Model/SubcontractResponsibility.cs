using System.ComponentModel.DataAnnotations;
using WetTrades.Context.Shared;

namespace WetTrades.Context.Model
{
    public class SubcontractResponsibility : PrimaryModel
    {
        public int? subcontractId { get; set; }
        public int? responsibilityId { get; set; }
        public DateTime createdAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        public virtual Subcontract? subcontract { get; set; }
        public virtual Responsibility? responsibility { get; set; }
    }
}