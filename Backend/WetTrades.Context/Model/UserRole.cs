
using Auth.Interfaces;
using WetTrades.Context.Shared;

namespace WetTrades.Context.Model
{
    public class UserRole : PrimaryModel, IAuthUserRole
    {
        public int UserID { get; set; }
        public int? mainEntityID { get; set; } //Null means the Role applies to all projects, i.e. global role
        public int RoleID { get; set; }
        public virtual Role? Role { get; set; }
    }
}