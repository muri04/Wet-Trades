using Microsoft.EntityFrameworkCore;

namespace Auth.Interfaces {
    public interface IAuthDbContext<TUser, TUserRole>
        where TUser : class, IAuthUser<TUserRole>
        where TUserRole : class, IAuthUserRole
    {
        DbSet<TUser> User { get; set; }
        DbSet<TUserRole> UserRole { get; set; }
        DbSet<TEntity> Set<TEntity>() where TEntity : class;
    }

}
