using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WetTrades.Context;
using WetTrades.Context.Model;
using WetTrades.Service.Services;

namespace WetTrades.API.BFF
{
    // ── Bulk-insert DTOs ────────────────────────────────────────────────────
    public record BulkSubcontractorDto(
        string CompanyName,
        string? RepresentativeName,
        string? CommercialRegistration,
        string? TaxCardNo,
        string? Phone,
        string? SecondaryPhone,
        string? Email
    );

    public record BulkProjectDto(
        string Name,
        string Code,
        string? Location
    );

    public static class BffEndpoints
    {
        public static WebApplication MapBffEndpoints(this WebApplication app)
        {
            var bff = app.MapGroup("/api")
                         .WithTags("BFF");

            // ── GET /api/app/bootstrap ──────────────────────────────────────
            // Returns all reference data (projects, subcontractors, trades,
            // trade items, responsibilities) in a single request.
            // Cached for 60 seconds.
            bff.MapGet("/app/bootstrap", async (BffService svc) =>
            {
                var result = await svc.GetBootstrapAsync();
                return Results.Ok(result);
            })
            .WithName("BFF_AppBootstrap")
            .WithSummary("Returns all reference data needed for application startup.")
            .WithOpenApi()
            .CacheOutput(o => o.Expire(TimeSpan.FromSeconds(60)));

            bff.MapGet("/app/search-index", async (BffService svc) =>
            {
                var result = await svc.GetSearchIndexAsync();
                return Results.Ok(result);
            })
            .WithName("BFF_AppSearchIndex")
            .WithSummary("Returns compact data for global search.")
            .WithOpenApi()
            .CacheOutput(o => o.Expire(TimeSpan.FromSeconds(120)));

            // ── GET /api/dashboard/initial ─────────────────────────────────
            // Returns KPIs, high-value alerts, time series, top projects, and
            // top subcontractors — all pre-aggregated server-side.
            // Accepts optional ?months={n} for the trend period (default 6).
            // Cached for 60 seconds.
            bff.MapGet("/dashboard/initial", async (
                    BffService svc,
                    [FromQuery] int months = 6) =>
            {
                var result = await svc.GetDashboardAsync(months);
                return Results.Ok(result);
            })
            .WithName("BFF_DashboardInitial")
            .WithSummary("Returns fully aggregated dashboard data in one call.")
            .WithOpenApi()
            .CacheOutput(o => o.Expire(TimeSpan.FromSeconds(60)));

            // ── GET /api/reports/summary ────────────────────────────────────
            // Returns report table rows, summary totals, filter options, and
            // pagination — all derived from a single EF Core query plan.
            // Accepts filter query params: month, quarter, year, location,
            // trade, projectName, projectCode, facilities, page, pageSize.
            // Cached for 30 seconds.
            bff.MapGet("/reports/summary", async (
                    BffService svc,
                    [FromQuery] string? month,
                    [FromQuery] string? quarter,
                    [FromQuery] string? year,
                    [FromQuery] string? location,
                    [FromQuery] string? trade,
                    [FromQuery] string? projectName,
                    [FromQuery] string? projectCode,
                    [FromQuery] string? facilities,
                    [FromQuery] int page = 1,
                    [FromQuery] int pageSize = 200) =>
            {
                var filters = new ReportFiltersQuery
                {
                    Month = month,
                    Quarter = quarter,
                    Year = year,
                    Location = location,
                    Trade = trade,
                    ProjectName = projectName,
                    ProjectCode = projectCode,
                    Facilities = facilities,
                    Page = page,
                    PageSize = pageSize
                };

                var result = await svc.GetReportSummaryAsync(filters);
                return Results.Ok(result);
            })
            .WithName("BFF_ReportsSummary")
            .WithSummary("Returns filtered report table rows with summary and filter options.")
            .WithOpenApi()
            .CacheOutput(o => o.Expire(TimeSpan.FromSeconds(30)));

            // ── GET /api/alerts/high-value ─────────────────────────────────
            // Subcontracts whose aggregated total (parent + addenda) >= 5M EGP.
            // Powers the Alerts page and sidebar badge without loading the
            // full subcontracts payload on the frontend.
            // Cached for 120 seconds.
            bff.MapGet("/alerts/high-value", async (BffService svc) =>
            {
                var result = await svc.GetHighValueAlertsAsync();
                return Results.Ok(result);
            })
            .WithName("BFF_AlertsHighValue")
            .WithSummary("Returns subcontracts exceeding the 5M EGP high-value threshold.")
            .WithOpenApi()
            .CacheOutput(o => o.Expire(TimeSpan.FromSeconds(120)));

            // ── GET /api/subcontractors/search ─────────────────────────────
            // Server-side search for the Subcontractors table.
            // Replaces the JS filter loop in useSubcontractorsTable that
            // previously ran against every loaded subcontractor on each keystroke.
            // Accepts ?q={term}&by={field}   (field defaults to "companyName")
            bff.MapGet("/subcontractors/search", async (
                    WetTradesDbContext db,
                    [FromQuery] string? q,
                    [FromQuery] string by = "companyName") =>
            {
                if (string.IsNullOrWhiteSpace(q))
                    return Results.Ok(Array.Empty<object>());

                var term = q.ToLower();

                var query = db.Subcontractors.AsNoTracking();

                query = by switch
                {
                    "commercialRegistration" => query.Where(s => s.commercialRegistration.ToLower().Contains(term)),
                    "taxCardNo"              => query.Where(s => s.taxCardNo.ToLower().Contains(term)),
                    "representative"         => query.Where(s => s.representativeName.ToLower().Contains(term)),
                    "email"                  => query.Where(s => s.email.ToLower().Contains(term)),
                    "phone"                  => query.Where(s => s.phone.ToLower().Contains(term)),
                    _                        => query.Where(s => s.companyName.ToLower().Contains(term)),
                };

                var results = await query
                    .OrderBy(s => s.companyName)
                    .Select(s => new
                    {
                        s.ID,
                        s.companyName,
                        s.representativeName,
                        s.commercialRegistration,
                        s.taxCardNo,
                        s.email,
                        s.phone,
                        s.secondaryphone,
                        s.status,
                        s.registrationDate,
                        s.totalProjects,
                        s.currentProjects,
                    })
                    .ToListAsync();

                return Results.Ok(results);
            })
            .WithName("BFF_SubcontractorsSearch")
            .WithSummary("Server-side search for subcontractors by field.")
            .WithOpenApi();

            // ── POST /api/bulk/subcontractors ───────────────────────────────
            // Accepts an array of subcontractor objects and inserts them all in
            // a single EF Core SaveChanges call.
            // Replaces the 'for (const row of rows) await addSubcontractor(row)'
            // loop in useSubcontractorsImport that fired N sequential HTTP requests.
            bff.MapPost("/bulk/subcontractors", async (
                    WetTradesDbContext db,
                    [Microsoft.AspNetCore.Mvc.FromBody] List<BulkSubcontractorDto> items) =>
            {
                if (items == null || items.Count == 0)
                    return Results.BadRequest("No items provided.");

                var entities = items.Select(i => new Subcontractor
                {
                    companyName            = i.CompanyName?.Trim() ?? "",
                    representativeName     = i.RepresentativeName?.Trim() ?? "",
                    commercialRegistration = i.CommercialRegistration?.Trim() ?? "",
                    taxCardNo              = i.TaxCardNo?.Trim() ?? "",
                    email                  = i.Email?.Trim() ?? "",
                    phone                  = i.Phone?.Trim() ?? "",
                    secondaryphone         = i.SecondaryPhone?.Trim() ?? "",
                    status                 = "active",
                    registrationDate       = DateTime.UtcNow,
                }).ToList();

                await db.Subcontractors.AddRangeAsync(entities);
                await db.SaveChangesAsync();

                return Results.Ok(new { Inserted = entities.Count });
            })
            .WithName("BFF_BulkInsertSubcontractors")
            .WithSummary("Bulk inserts subcontractors in a single DB round-trip.")
            .WithOpenApi();

            // ── POST /api/bulk/projects ────────────────────────────────────
            // Accepts an array of project objects and inserts them all in
            // a single EF Core SaveChanges call.
            // Replaces the 'for (const row of rows) await addProject(row)'
            // loop in useProjectsTable that fired N sequential HTTP requests.
            bff.MapPost("/bulk/projects", async (
                    WetTradesDbContext db,
                    [Microsoft.AspNetCore.Mvc.FromBody] List<BulkProjectDto> items) =>
            {
                if (items == null || items.Count == 0)
                    return Results.BadRequest("No items provided.");

                var entities = items.Select(i => new Project
                {
                    name     = i.Name?.Trim() ?? "",
                    code     = i.Code?.Trim() ?? "",
                    location = i.Location?.Trim() ?? "",
                }).ToList();

                await db.Projects.AddRangeAsync(entities);
                await db.SaveChangesAsync();

                return Results.Ok(new { Inserted = entities.Count });
            })
            .WithName("BFF_BulkInsertProjects")
            .WithSummary("Bulk inserts projects in a single DB round-trip.")
            .WithOpenApi();

            return app;
        }
    }
}
