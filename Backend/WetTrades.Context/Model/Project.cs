using System.ComponentModel.DataAnnotations;
using WetTrades.Context.Shared;

namespace WetTrades.Context.Model
{
    public class Project : PrimaryModel
    {
        public string name { get; set; }
        public string code { get; set; }
        public string location { get; set; }


        // Navigation Properties
        public virtual ICollection<Subcontract> subcontracts { get; set; } = new List<Subcontract>();

    }
}
