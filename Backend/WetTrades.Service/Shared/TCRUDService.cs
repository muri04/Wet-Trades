using Microsoft.EntityFrameworkCore;
using RnD.Utilities.Filter;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic;
using System.Reflection;
using System.Text;
using System.Linq.Dynamic.Core;
using System.Net.Http.Json;
using System.Text.Json;
using WetTrades.Context.Shared;
using Auth.Interfaces;
using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;
using Auth;

namespace WetTrades.Services.BaseServices
{
   public class TCRUDService<C, TUser, TUserRole> 
        where C : DbContext, IAuthDbContext<TUser, TUserRole>
        where TUser: class, IAuthUser<TUserRole>
        where TUserRole: class, IAuthUserRole
{
        protected readonly C dbContext;
        protected readonly AuthService<TUser, TUserRole> authService;


        public TCRUDService(C DBContext, AuthService<TUser, TUserRole> authService)
        {
            this.dbContext = DBContext;
            this.authService = authService;
        }

        private int SaveChanges() {
            try {
                return this.dbContext.SaveChanges();
            } catch (DbUpdateException) {
                return -1;
            }
        }

        public FilterResultDTO<T> Get<T>(
            string? where = null,
            object[]? whereParams = null,
            string[]? includes = null,
            string? select = null,
            int take = 0,
            int skip = 0,
            string? orderBy = null
        ) where T : class
        {
            var query = this.dbContext.Set<T>()
                .RnD_Filter<T>(where, whereParams, includes, select, take, skip, orderBy)
                .AsSplitQuery();
            var count = query.Count();
            return new FilterResultDTO<T> {
                data = query.ToList(),
                count = count
            };
        }

        public FilterResultDTO<T> Get<T>(
            string? where = null,
            string? whereParams = null,
            string? includes = null,
            string? select = null,
            int take = 0,
            int skip = 0,
            string? orderBy = null
        ) where T : class
        {
          var query = this.dbContext
                .Set<T>()
                .RnD_Filter<T>(where, whereParams, includes, select, take, skip, orderBy)
                .AsSplitQuery();
            var count = query.Count();
            return new FilterResultDTO<T> {
                data = query.ToList(),
                count = count
            };   
        }

        public FilterResultDTO<T> AuthGet<T>(
            ClaimsPrincipal user,
            int[] requiredAccess, 
            string? where = null,
            string? whereParams = null,
            string? includes = null,
            string? select = null,
            int take = 0,
            int skip = 0,
            string? orderBy = null
        ) where T : class
        {                              
            var query = this.authService.RnD_ProtectGet(this.dbContext.Set<T>(), user, requiredAccess)
                .RnD_Filter<T>(where, whereParams, includes, select, take, skip, orderBy);

            int count = query.Count();
            return new FilterResultDTO<T> {
                data = query.ToList(),
                count = count
            }; 
        }

        public FilterResultDTO<T> AuthGet<T>(
            ClaimsPrincipal user,
            int[] requiredAccess,
            string? where = null,
            object[]? whereParams = null,
            string[]? includes = null,
            string? select = null,
            int take = 0,
            int skip = 0,
            string? orderBy = null
        ) where T : class
        {                              
            var query = this.authService.RnD_ProtectGet(this.dbContext.Set<T>(), user, requiredAccess)
                .RnD_Filter<T>(where, whereParams, includes, select, take, skip, orderBy);

            int count = query.Count();
            return new FilterResultDTO<T> {
                data = query.ToList(),
                count = count
            }; 
        }

        public int Add<T>(List<T> items) where T : class
        {
            this.dbContext.Set<T>().AddRange(items);
            return this.SaveChanges();
        }

        public int AuthAdd<T, TParent>(DbContext dbContext, ClaimsPrincipal user, int[] requiredAccess, List<T> items)
            where T : PrimaryModel
            where TParent: PrimaryModel
        {
            if (this.authService.Rnd_ProtectAdd<T, TParent>(dbContext, user, requiredAccess, items)) {
                this.dbContext.Set<T>().AddRange(items);
                return this.SaveChanges();
            } else {
                return -1;
            }
        }

        public int Update<T>(List<T> items) where T : class
        {
            this.dbContext.Set<T>().UpdateRange(items);
            return dbContext.SaveChanges();
        }

        public int AuthUpdate<T>(DbContext dbContext, ClaimsPrincipal user, int[] requiredAccess, List<T> items) where T : PrimaryModel
        {
            if (this.authService.Rnd_ProtectUpdate<T>(dbContext, user, requiredAccess, items)) {
                this.dbContext.Set<T>().UpdateRange(items);
                return this.SaveChanges(); 
           } else {
            return -1;
           }
        }

        public int Delete<T>(string IDs) where T : PrimaryModel
        {
            var data = IDs.Split(',').Select(s => int.Parse(s.Trim())).ToArray();
            return Delete<T>(data);
        }

        public int Delete<T>(int[] IDs) where T : PrimaryModel
        {
            var stuff2Delete = this.dbContext.Set<T>()
            .Where(rec => IDs.Contains(rec.ID));
            this.dbContext.Set<T>().RemoveRange(stuff2Delete);
            return dbContext.SaveChanges();
        }

        public int AuthDelete<T>(DbContext dbContext, ClaimsPrincipal user, int[] requiredAccess, string IDs) where T : PrimaryModel
        {
            if (this.authService.Rnd_ProtectDelete<T>(dbContext, user, requiredAccess, IDs)) {
                var stuff2Delete = IDs.Split(',').Select(s => Int32.Parse(s.Trim())).ToArray();
                this.dbContext.Set<T>().RemoveRange(dbContext.Set<T>().Where("@0.Contains(ID)", stuff2Delete));
                return this.SaveChanges();
            } else {
                return -1;
            }
        }
    }
}
