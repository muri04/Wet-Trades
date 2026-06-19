
namespace Auth.Interfaces {
    public interface IAuthUser<TUserRole> 
        where TUserRole : IAuthUserRole
    {
        int ID { get; set; }
        string Username { get; set; }
        string PasswordHashed { get; set; }
        ICollection<TUserRole>? UserRole { get; set; }
    }

    public interface IAuthUserRole
    {
        int ID { get; set; }
        int UserID { get; set; }
        int? mainEntityID { get; set; } // Null means the role applies to all projects
        int RoleID { get; set; }
    }
}
