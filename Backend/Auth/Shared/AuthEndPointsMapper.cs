using Microsoft.IdentityModel.Tokens;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.AspNetCore.Identity;
using Auth.Interfaces;

namespace Auth.Shared {
    public static class AuthEndPointsMapper {
        static public WebApplication Rnd_MapAuthEndPoints<TUser, TUserRole, TContext>(this WebApplication app, AuthService<TUser, TUserRole> authService, string JWTiss, string JWTaud, byte[] secretKey, string OIDCiss, string OIDCaud)
            where TUser: class, IAuthUser<TUserRole>
            where TUserRole: class, IAuthUserRole
            where TContext: class, IAuthDbContext<TUser, TUserRole>
        {
            app.MapPost("/Auth/GetToken", async (UserCredentials userCredentials, TContext db) => {
                if (userCredentials is null) {
                    return Results.BadRequest("Invalid Client Request");
                }
                var Hasher = new PasswordHasher<TUser>();

                // First get the user by username only
                var user = await db.User.Include("UserRole").FirstOrDefaultAsync(user => user.Username == userCredentials.Username);
                
                // Then verify the password in memory
                if (user != null && Hasher.VerifyHashedPassword(null, user.PasswordHashed, userCredentials.Password) == PasswordVerificationResult.Success) {
                    var handler = new JwtSecurityTokenHandler();
                    var accessTokenString = handler.WriteToken(authService.GenerateToken(
                        user, 
                        new SymmetricSecurityKey(secretKey),
                        JWTiss,
                        JWTaud, 
                        true));
                    var refreshTokenString = handler.WriteToken(authService.GenerateToken(
                        user, 
                        new SymmetricSecurityKey(secretKey),
                        JWTiss,
                        JWTaud,
                        false));
                    return Results.Ok(new {accessToken = accessTokenString, refreshToken = refreshTokenString});
                } else {
                    return Results.Unauthorized();
                }
            }).AllowAnonymous();

            app.MapPost("/Auth/RefreshToken", async ([FromBody] Token token, TContext db) => {
                var validationParameters = new TokenValidationParameters {
                    ValidateIssuer = true,
                    ValidIssuer = JWTiss,
                    ValidateAudience = true,
                    ValidAudience = JWTaud,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKeys =  new List<SecurityKey> { new SymmetricSecurityKey(secretKey) },
                    ValidateLifetime = true
                };
                
                var tokenHandler = new JwtSecurityTokenHandler();

                try {
                    tokenHandler.ValidateToken(token.token, validationParameters, out SecurityToken validatedToken);
                    if (await db.User.Include("UserRole").FirstAsync(u => u.Username == tokenHandler.ReadJwtToken(token.token).Subject) is TUser user) {
                        var accessTokenString = authService.GenerateToken(
                            user, 
                            new SymmetricSecurityKey(secretKey),
                            JWTiss, 
                            JWTaud, 
                            false);
                        return Results.Ok(new { accessToken = new JwtSecurityTokenHandler().WriteToken(accessTokenString), refreshToken = token.token});
                    } else {
                        return Results.Unauthorized();
                    }

                } catch (SecurityTokenValidationException) {
                    return Results.Unauthorized();
                }
            }).AllowAnonymous();

            app.MapPost("/Auth/GetTokenFromIDToken", async ([FromBody] Token token, TContext db) => {
                var validationParameters = new TokenValidationParameters {
                    ValidateIssuer = true,
                    ValidIssuer = OIDCiss,
                    ValidateAudience = true,
                    ValidAudience = OIDCaud,
                    ValidateIssuerSigningKey = false,
                    ValidateLifetime = true,
                    //TODO: add public key
                    SignatureValidator = delegate (string token, TokenValidationParameters parameters)
                    {
                        var jwt = new JwtSecurityToken(token);

                        return jwt;
                    },
                };
                
                var tokenHandler = new JwtSecurityTokenHandler();

                try {
                    tokenHandler.ValidateToken(token.token, validationParameters, out SecurityToken validatedToken);
                    var jwtToken = tokenHandler.ReadJwtToken(token.token);
                    var usernameClaim = jwtToken.Claims.FirstOrDefault(c => c.Type == "preferred_username")?.Value 
                    ?? jwtToken.Claims.FirstOrDefault(c => c.Type == "name")?.Value;

                    if (usernameClaim == null) {
                        var allClaims = jwtToken.Claims.Select(c => $"{c.Type}: {c.Value}").ToList();
                        return Results.BadRequest(new { 
                            error = "No username found in token", 
                            claims = allClaims 
                        });
                    }
                    
                    // Try case-insensitive lookup
                    var user = await db.User.Include(u => u.UserRole).FirstOrDefaultAsync(u => u.Username.ToLower() == usernameClaim.ToLower());
                    
                    if (user != null) {    
                        var accessTokenString = authService.GenerateToken(
                            user, 
                            new SymmetricSecurityKey(secretKey),
                            JWTiss, 
                            JWTaud, 
                            false);
                        return Results.Ok(new { accessToken = new JwtSecurityTokenHandler().WriteToken(accessTokenString), refreshToken = token.token});
                    } else {
                        // Return detailed error with available users
                        var allUsers = await db.User.Select(u => u.Username).ToListAsync();
                        return Results.BadRequest(new { 
                            error = "User not found in database", 
                            searchedFor = usernameClaim,
                            availableUsers = allUsers 
                        });
                    }

                } catch (SecurityTokenValidationException ex) {
                    return Results.BadRequest(new { 
                        error = "Token validation failed", 
                        details = ex.Message 
                    });
                } catch (Exception ex) {
                    return Results.BadRequest(new { 
                        error = "Authentication error", 
                        details = ex.Message 
                    });
                }
            }).AllowAnonymous();

            return app;
        }
    }
}