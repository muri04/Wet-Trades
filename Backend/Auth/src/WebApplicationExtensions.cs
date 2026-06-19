using System.Text;
using Auth.Shared;
using Auth.Interfaces;

namespace Auth {
    public static class WebApplicationExtensions {     
         public static void RnD_EnableAuth<TUser, TUserRole, TContext>(this WebApplication app, string JWTiss, string JWTaud, string secretKey,string OIDCiss, string OIDCaud ,string mainEntity, string relationsFile, bool globalOnly = false) 
            where TUser: class, IAuthUser<TUserRole>
            where TUserRole: class, IAuthUserRole
            where TContext: class, IAuthDbContext<TUser, TUserRole>
         {
            var authService = app.Services.GetRequiredService<AuthService<TUser, TUserRole>>();
            authService.Enable(mainEntity, relationsFile, globalOnly);
            app.Rnd_MapAuthEndPoints<TUser, TUserRole, TContext>(authService, JWTiss, JWTaud, Encoding.UTF8.GetBytes(secretKey), OIDCiss, OIDCaud);
            app.UseAuthentication();
            app.UseAuthorization();
        }
    }
}