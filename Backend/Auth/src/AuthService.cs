
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using System.Linq.Dynamic.Core;

using Auth.Shared;
using Auth.Interfaces;

namespace Auth {    
    public class AuthService<TUser, TUserRole>
        where TUser: class, IAuthUser<TUserRole>
        where TUserRole: class, IAuthUserRole
    {
        private Dictionary<string, RelationshipInfo>? relations;
        private string? mainEntity;
        private string? relationsFile;
        private Dictionary<string, string>? predicates;
        private bool enabled = false;
        public bool globalOnly = false;
        public virtual JwtSecurityToken GenerateToken(TUser user, SymmetricSecurityKey secretKey, string iss, string aud, bool access)
        {
            var signingCredentials = new SigningCredentials(secretKey, SecurityAlgorithms.HmacSha256);
            var claims = new List<Claim> 
            { 
                new (JwtRegisteredClaimNames.Sub, user.Username), 
                new ("roles", string.Join(",", (user.UserRole ?? []).Select(r => $"{r.mainEntityID?.ToString() ?? "*"}:{r.RoleID}"))),
                new ("userID", user.ID.ToString())
            };
            
            // Extended token lifetimes: 30 minutes for access, 24 hours for refresh
            var expiration = access ? 30 : 1440;
            return new JwtSecurityToken(
                issuer: iss,
                audience: aud,
                claims: claims,
                expires: DateTime.Now.AddMinutes(expiration),
                signingCredentials: signingCredentials
            );
        }

        private async Task LoadRelationsAsync()
        {
            using FileStream stream = File.OpenRead(this.relationsFile);
            this.relations = await JsonSerializer.DeserializeAsync<Dictionary<string, RelationshipInfo>>(stream);
        }

        private void ConstructQueryPredicates()
        {
            foreach (string entity in this.relations.Keys)
            {
                string predicate = "";
                string currEntity = entity;
                int numParentheses = 0;

                while (!currEntity.Equals(this.mainEntity) && !string.IsNullOrEmpty(this.relations[currEntity].Parent))
                {
                    bool toMany = this.relations[currEntity].ToMany;
                    currEntity = this.relations[currEntity].Parent;
                    predicate = $"{predicate}{char.ToLower(currEntity[0]) + currEntity[1..]}.";
                    if (toMany)
                    {
                        predicate = $"{predicate}Any({currEntity.ToLower()} => {currEntity.ToLower()}.";
                        numParentheses += 1;
                    }
                }
                predicate = $"{predicate}UserRole.Any(ur => ur.UserID == @0 && ur.mainEntityID != null && @1.Contains(ur.Role.ID)){new string(')', numParentheses)}";
                this.predicates.TryAdd(entity, predicate);
            }
        }

        public string? GetPredicate(string resource)
        {
            this.predicates.TryGetValue(resource, out string? predicate);
            return predicate;
        }

        public bool IsEnabled()
        {
            return this.enabled;
        }

        public void Enable(string mainEntity, string relationsFile, bool globalOnly = false)
        {
            this.enabled = true;
            this.mainEntity = mainEntity;
            this.relationsFile = relationsFile;
            this.predicates = new Dictionary<string, string>();
            this.globalOnly = globalOnly;

            try
            {
                this.LoadRelationsAsync().Wait();
            }
            catch (Exception)
            {
                Console.WriteLine("Could not load relations from Relations.json");
                return;
            }

            this.ConstructQueryPredicates();
        }

        public static void ConfigureAuthModels<T>(ModelBuilder modelBuilder) 
            where T: class, IAuthMainEntity<TUserRole>
        {
            modelBuilder.Entity<TUser>(entity => {
                entity.HasMany(u => u.UserRole)
                    .WithOne()
                    .HasForeignKey(ur => ur.UserID)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(u => u.Username)
                    .IsUnique();
            });
            
            modelBuilder.Entity<TUserRole>(entity => {
                entity.HasOne<T>(typeof(T).ToString().Split('.').Last())
                    .WithMany("UserRole")
                    .HasForeignKey(ur => ur.mainEntityID)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(ur => new { ur.UserID, ur.mainEntityID })
                    .IsUnique()
                    .HasFilter(null);
            });
        }

        public string GetParent(string entity) {
            if (entity.Equals("UserRole")) {
                return "mainEntity";
            }
            this.relations.TryGetValue(entity, out RelationshipInfo relation);
            return relation.Parent;
        }


        // ProtectX functions add necessary filtering for authorization

        public IQueryable<T> RnD_ProtectGet<T>(IQueryable<T> q, ClaimsPrincipal user, int[] requiredAccess)
            where T: class
        {
            if (!this.enabled) {
                return q;
            }
            
            var roleClaim = user.FindFirst(c => c.Type == "roles");
            var userIDClaim = user.FindFirst(c => c.Type == "userID");
            
            if (roleClaim == null  || userIDClaim == null) {
                return Enumerable.Empty<T>().AsQueryable();
            } 

            int userID;
            try {
                userID = int.Parse(userIDClaim.Value);
            } catch (Exception) {
                return Enumerable.Empty<T>().AsQueryable();
            }

            if (requiredAccess.Length == 0) {
                return q;
            }

            // Check Token for global roles first
            IEnumerable<int> globalRoles = [];
            string[] roles = roleClaim.Value.Split(",");
            foreach (string role in roles) {
                string[] rv = role.Split(":");
                if (rv[0] == "*") {
                    globalRoles = globalRoles.Append(int.Parse(rv[1]));
                }
            }
            if (globalRoles.Intersect(requiredAccess).Any())
            {
                return q;
            }
            
            if (this.globalOnly) {
                return Enumerable.Empty<T>().AsQueryable();
            }
            
            string TypeName = typeof(T).ToString().Split('.').Last();
            string? predicate = this.GetPredicate(TypeName);

            return predicate != null ? q.Where(predicate, userID, requiredAccess) : Enumerable.Empty<T>().AsQueryable();
        }

        public bool Rnd_ProtectAdd<T, TParent>(DbContext dbContext, ClaimsPrincipal user, int[] requiredAccess, List<T> items) 
            where T: class
            where TParent: class
        {
            if (!this.enabled) {
                return true;
            }

            var roleClaim = user.FindFirst(c => c.Type == "roles");
            var userIDClaim = user.FindFirst(c => c.Type == "userID");

            if (roleClaim == null  || userIDClaim == null) {
                return false;
            } 

            int userID;
            try {
                userID = int.Parse(userIDClaim.Value);
            } catch (Exception) {
                return false;
            }

            if (requiredAccess.Length == 0)
            {
                return true;
            }

            string TypeName = typeof(T).ToString().Split('.').Last();

            // Check Token for global roles first
            IEnumerable<int> globalRoles = [];
            string[] roles = roleClaim.Value.Split(",");
            foreach (string role in roles)
            {
                string[] rv = role.Split(":");
                if (rv[0] == "*") {
                    globalRoles = globalRoles.Append(int.Parse(rv[1]));
                }
            }

            if (globalRoles.Intersect(requiredAccess).Any()) {
                return true;
            }
            if (TypeName.Equals(this.mainEntity))
            {
                return false;
            }

            if (this.globalOnly)
            {
                return false;
            }

            var parentIds = items.AsQueryable()
                .Select($"{this.GetParent(TypeName)}ID")
                .Distinct()
                .OfType<int>()
                .ToList();

            var ParentTypeName = typeof(TParent).ToString().Split('.').Last();

            var accessibleParentsCount = dbContext.Set<TParent>()
                .Where(p => parentIds.Contains(EF.Property<int>(p, "ID")))
                .Where(this.GetPredicate(ParentTypeName), userID, requiredAccess)
                .Count();
            
            return parentIds.Count() == accessibleParentsCount;
        }

        public bool Rnd_ProtectUpdate<T>(DbContext dbContext, ClaimsPrincipal user, int[] requiredAccess, List<T> items) 
            where T: class
        {
            if (!this.enabled) {
                return true;
            }

            var roleClaim = user.FindFirst(c => c.Type == "roles");
            var userIDClaim = user.FindFirst(c => c.Type == "userID");
            
            if (roleClaim == null  || userIDClaim == null) {
                return false;
            } 

            int userID;
            try {
                userID = int.Parse(userIDClaim.Value);
            } catch (Exception) {
                return false;
            }

            if (requiredAccess.Length == 0) {
                return true;
            }

            // Check Token for global roles first
            IEnumerable<int> globalRoles = [];
            string[] roles = roleClaim.Value.Split(",");
            foreach (string role in roles) {
                string[] rv = role.Split(":");
                if (rv[0] == "*") {
                    globalRoles = globalRoles.Append(int.Parse(rv[1]));
                }
            }
            if (globalRoles.Intersect(requiredAccess).Any())
            {
                return true;
            }
            
            if (this.globalOnly) {
                return false;
            }
        

            if (requiredAccess.Length == 0) {
                return true;
            }

            string TypeName = typeof(T).ToString().Split('.').Last(); 
            string? predicate = this.GetPredicate(TypeName);

            if (predicate == null) {
                return false;
            }

            var Ids = items.AsQueryable<T>()
                .Select("ID")
                .Distinct(); 
       
            var accessibleDataCount = dbContext.Set<T>()
                .Where("@0.Contains(ID)", Ids)
                .Where(predicate, userID, requiredAccess)
                .Distinct()
                .Count();

            return Ids.Count() == accessibleDataCount;
        }

        public bool Rnd_ProtectDelete<T>(DbContext dbContext, ClaimsPrincipal user, int[] requiredAccess, string IDs)  
            where T: class 
        {
            if (!this.enabled) {
                return true;
            }
            var roleClaim = user.FindFirst(c => c.Type == "roles");
            var userIDClaim = user.FindFirst(c => c.Type == "userID");
            
            if (roleClaim == null  || userIDClaim == null) {
                return false;
            }

            int userID;
            try {
                userID = int.Parse(userIDClaim.Value);
            } catch (Exception) {
                return false;
            }

            if (requiredAccess.Length == 0) {
                return true;
            }

            var Ids = IDs.Split(',').Select(s => Int32.Parse(s.Trim())).ToArray();

            // Check Token for global roles first
            IEnumerable<int> globalRoles = [];
            string[] roles = roleClaim.Value.Split(",");
            foreach (string role in roles) {
                string[] rv = role.Split(":");
                if (rv[0] == "*") {
                    globalRoles = globalRoles.Append(int.Parse(rv[1]));
                }
            }
            if (globalRoles.Intersect(requiredAccess).Any())
            {
                return true;
            }
            
            if (this.globalOnly) {
                return false;
            }
            
            string TypeName = typeof(T).ToString().Split('.').Last();
            string? predicate = this.GetPredicate(TypeName);

            if (predicate == null) {
                return false;
            }

            var accessibleData = dbContext.Set<T>()
                .Where("@0.Contains(ID)", Ids)
                .Where(predicate, userID, requiredAccess)
                .Distinct();            
            
            return Ids.Count() == accessibleData.Count();
        }
    }
}