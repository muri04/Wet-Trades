using System.ComponentModel.DataAnnotations;
using WetTrades.Context.Shared;

namespace WetTrades.Context.Model
{
    public class TradeItem : PrimaryModel
    {
        public int? tradeId { get; set; }
        public string name { get; set; } = string.Empty;
        public string? unit { get; set; }
        public string? description { get; set; }

        // Navigation Properties
        public virtual Trade? trade { get; set; }
        public virtual ICollection<SubcontractTradeItem> subcontractTradeItems { get; set; } = new List<SubcontractTradeItem>();
    }
}
