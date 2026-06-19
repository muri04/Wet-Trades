using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Linq.Dynamic.Core;
using System.Text.Json;

namespace RnD.Utilities.Filter
{
    public static class IQueryableFilterExtension
    {

        public static IQueryable<T> RnD_Filter<T>(
               this IQueryable<T> dbSet,
               string? where = null,
               object[]? whereParams = null,
               string[]? includes = null,
               string? select = null,
               int take = 0,
               int skip = 0,
               string? orderBy = null
           ) where T : class
        {
            var query = dbSet.AsNoTracking();

            if (!string.IsNullOrEmpty(where))
                query = query.Where(where, whereParams);

            if (!string.IsNullOrEmpty(orderBy))
                query = query.OrderBy(orderBy);

            if (includes != null)
                foreach (string inc in includes)
                    query = query.Include(inc);

            if (select != null)
                query = query.Select<T>($"new({select})");
            // .Cast<dynamic>()
            // .SingleAsync();

            if (skip > 0)
                query = query.Skip(skip);

            if (take > 0)
                query = query.Take(take);

            return query;
        }

        public static IQueryable<T> RnD_Filter<T>(
            this IQueryable<T> dbSet,
            string? where = null,
            string? whereParams = null,
            string? includes = null,
            string? select = null,
            int take = 0,
            int skip = 0,
            string? orderBy = null
        ) where T : class
        {
            object[]? parsedWhereParams = null;
            string[]? parsedIncludes = null;

            if (!string.IsNullOrEmpty(where) && whereParams != null)
                parsedWhereParams = JsonSerializer.Deserialize<object[]>(whereParams);

            if (includes != null)
                parsedIncludes = includes?.Split(',').Select(s => s.Trim()).ToArray();

            return dbSet.RnD_Filter(where, parsedWhereParams, parsedIncludes, select, take, skip, orderBy);
        }
    }
}