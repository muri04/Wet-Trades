
namespace Auth.Interfaces {
    public interface IAuthMainEntity<TUserRole> 
        where TUserRole : IAuthUserRole
    {
        int ID { get; set; }
        ICollection<TUserRole> UserRole { get; set; }
    }
}
