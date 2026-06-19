using System.ComponentModel.DataAnnotations;
using WetTrades.Context.Shared;
using Auth.Interfaces;

namespace WetTrades.Context.Model
{
    public class User : PrimaryModel, IAuthUser<UserRole>
    {
        [MaxLength(255)]
        public string name { get; set; }
        [MaxLength(255)]
        public string email { get; set; }
        public string Username { get; set; }
        public string PasswordHashed { get; set; } 

        public string role { get; set; }
        public string department { get; set; }
        public string status { get; set; }
        public DateTime createdAt { get; set; }
        public DateTime lastLogin { get; set; }
        public string phone { get; set; }
        public string avatar { get; set; }
        public virtual ICollection<UserRole> UserRole { get; set; }
    }
}
