using System.ComponentModel.DataAnnotations;
using WetTrades.Context.Shared;

namespace WetTrades.Context.Model
{
    public class SubcontractTradeItem : PrimaryModel
    {
        public int? subcontractId { get; set; }
        public int? tradeItemId { get; set; }
        public decimal? quantity { get; set; }
        public decimal? unitPrice { get; set; }
        public decimal? totalPrice { get; set; }
        public decimal? wastagePercentage { get; set; } = 0;
        public DateTime createdAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        public virtual Subcontract? subcontract { get; set; }
        public virtual TradeItem? tradeItem { get; set; }
    }
}