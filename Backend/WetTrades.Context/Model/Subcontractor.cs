using System.ComponentModel.DataAnnotations;
using WetTrades.Context.Shared;
using System.ComponentModel.DataAnnotations.Schema;
namespace WetTrades.Context.Model
{
    public class Subcontractor : PrimaryModel
    {
        [Column(TypeName = "nvarchar(255)")]
        public string companyName { get; set; }
        [Column(TypeName = "nvarchar(255)")]
        public string representativeName { get; set; }
        public string commercialRegistration { get; set; }
        public string taxCardNo { get; set; }
        public string email { get; set; }
        public string phone { get; set; }
        public string secondaryphone { get; set; }

        public string status { get; set; }
        public int totalProjects { get; set; }
        public int currentProjects { get; set; }
        public DateTime registrationDate { get; set; }


        // Navigation Properties
        public virtual ICollection<Subcontract> subcontracts { get; set; } = new List<Subcontract>();

    }
}
