
using WetTrades.Context.Shared;
using WetTrades.Service.Services;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using RnD.Utilities.Filter;
using System.Diagnostics.Contracts;
using Auth;
using WetTrades.Context;

namespace WetTrades.API.Shared
{
    public static class EndPointsMaper
    {
        static private string GetModelName<T>() where T : class
        {
            return typeof(T).ToString().Split('.').Last();
        }

        static public RouteHandlerBuilder RnD_MapPing(this WebApplication app)
        {
            return app.MapGet("/ping", () => "pong")
                .WithName("ping")
                .WithOpenApi();
        }

        static public RouteGroupBuilder RnD_MapGroup<T>(this WebApplication app) where T : class
        {
            string TypeName = GetModelName<T>();
            return app.MapGroup(TypeName).WithTags(TypeName);
        }


        static public RouteGroupBuilder RnD_MapFixedLookup<T>(this WebApplication app) where T : class
        {
            string TypeName = GetModelName<T>();
            var GP = app.MapGroup(TypeName).WithTags(["Fixed Lookups"]);
            GP.RnD_MapGet<T>([]).CacheOutput(options => { options.Expire(TimeSpan.FromDays(3)); });
            return GP;
        }

        static public RouteHandlerBuilder RnD_MapGet<T>(this RouteGroupBuilder app, int[] requiredAccess) where T : class
        {
            string TypeName = GetModelName<T>();

            return app.MapGet("/", IResult (
                    HttpContext context,
                    WetTradesCRUDService service,
                    string? where = null,
                    string? whereParams = null,
                    string? includes = null,
                    string? select = null,
                    int take = 0,
                    int skip = 0,
                    string? orderBy = null
                ) =>
            {
                // Convert string parameters to the correct types
                object[]? whereParamsArray = !string.IsNullOrEmpty(whereParams) ? new object[] { whereParams } : null;
                string[]? includesArray = !string.IsNullOrEmpty(includes) ? includes.Split(',') : null;

                return Results.Ok(service.AuthGet<T>(context.User, requiredAccess, where, whereParamsArray, includesArray, select, take, skip, orderBy));
            })
            .WithName("Get " + TypeName)
            .WithDescription("Feth the data from api based on LINQ dynamic expressions")
            .WithOpenApi(generatedOperation =>
            {
                var parameter = generatedOperation.Parameters[0];
                parameter.Description = "The ID associated with the created Todo";
                return generatedOperation;
            });
            //.CacheOutput((options =>
            //{
            //    o(builder => builder.Expire(TimeSpan.FromSeconds(10)));
            //}));
        }

        static public RouteHandlerBuilder RnD_MapLongGet<T>(this RouteGroupBuilder app, int[] requiredAccess) where T : PrimaryModel
        {
            string TypeName = GetModelName<T>();

            return app.MapPost("/Get", (
                WetTradesCRUDService service,
                HttpContext context,
                FilterRequestDTO filter) =>
            {
                return Results.Ok(service.AuthGet<T>(context.User, requiredAccess, filter.where, filter.whereParam, filter.includes, filter.select, filter.take, filter.skip, filter.orderBy));
            })
            .WithName("Long Get " + TypeName)
            .WithDescription("Feth the data from api based on LINQ dynamic expressions this one is used when search criteria is too long or u want to skip caching")
            .WithOpenApi();
        }

        static public RouteHandlerBuilder RnD_MapPost<T, TParent>(this RouteGroupBuilder app, int[] requiredAccess)
            where T : PrimaryModel
            where TParent : PrimaryModel
        {
            string TypeName = GetModelName<T>();

            return app.MapPost("/", (
                WetTradesCRUDService service,
                WetTradesDbContext dbContext,
                HttpContext context,
                [FromBody] List<T> data) =>
            {
                return Results.Ok(service.AuthAdd<T, TParent>(dbContext, context.User, requiredAccess, data));
            })
            .WithName("Batch Add " + TypeName)
            .WithDescription("creates an entry in the db the array must follow the model structure, if an enety has ID then it is handeled as update")
            .WithOpenApi();
        }

        static public RouteHandlerBuilder RnD_MapPut<T>(this RouteGroupBuilder app, int[] requiredAccess) where T : PrimaryModel
        {
            string TypeName = GetModelName<T>();

            return app.MapPut("/", (
                WetTradesCRUDService service,
                WetTradesDbContext dbContext,
                HttpContext context,
                [FromBody] List<T> data) =>
            {
                return Results.Ok(service.AuthUpdate<T>(dbContext, context.User, requiredAccess, data));
            })
            .WithName("Batch Update " + TypeName)
            .WithDescription("creates an entry in the db the array must follow the model structure, if an enety has ID then it is handeled as update")
            .WithOpenApi();
        }

        static public RouteHandlerBuilder RnD_MapDelete<T>(this RouteGroupBuilder app, int[] requiredAccess) where T : PrimaryModel
        {
            string TypeName = GetModelName<T>();

            return app.MapDelete("/", (
                WetTradesCRUDService service,
                WetTradesDbContext dbContext,
                HttpContext context,
                string IDs) =>
            {
                return Results.Ok(service.AuthDelete<T>(dbContext, context.User, requiredAccess, IDs));
            })
            .WithName("Hard Delete " + TypeName)
            .WithDescription("Permanently delete records based on their IDs")
            .WithOpenApi();
        }

    }
}