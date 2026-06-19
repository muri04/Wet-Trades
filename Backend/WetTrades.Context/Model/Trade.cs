using System.ComponentModel.DataAnnotations;
using WetTrades.Context.Shared;

namespace WetTrades.Context.Model
{
    public class Trade : PrimaryModel
    {
        public string name { get; set; } = string.Empty;
        public string category { get; set; } = string.Empty;
        public string? description { get; set; }

        // Navigation Properties
        public virtual ICollection<TradeItem> tradeItems { get; set; } = new List<TradeItem>();

    }
}