using Microsoft.EntityFrameworkCore;
using WetTrades.Context;
using WetTrades.Context.Model;

namespace WetTrades.Service.Services
{
    // ─────────────────────────────────────────────
    // DTOs returned by BFF endpoints
    // ─────────────────────────────────────────────

    public record ProjectDto(int Id, string Name, string Code, string Location);
    public record SubcontractorDto(
        int Id,
        string CompanyName,
        string Status,
        string? RepresentativeName,
        string? CommercialRegistration,
        string? TaxCardNo,
        string? Email,
        string? Phone,
        string? SecondaryPhone
    );

    public record TradeDto(int Id, string Name, string Category, string? Description);
    public record TradeItemDto(int Id, int? TradeId, string Name, string? Unit, string? Description);
    public record ResponsibilityDto(int Id, string Name, string? Category, string? Description);
    public record SearchIndexProjectDto(int Id, string Name, string? Location);
    public record SearchIndexSubcontractorDto(int Id, string CompanyName, string? RepresentativeName);
    public record SearchIndexSubcontractDto(int Id, string? ContractNumber, int? ProjectId);

    public class BootstrapDto
    {
        public List<ProjectDto> Projects { get; init; } = [];
        public List<SubcontractorDto> Subcontractors { get; init; } = [];
        public List<TradeDto> Trades { get; init; } = [];
        public List<TradeItemDto> TradeItems { get; init; } = [];
        public List<ResponsibilityDto> Responsibilities { get; init; } = [];
        public DateTime GeneratedAt { get; init; } = DateTime.UtcNow;
    }

    public class SearchIndexDto
    {
        public List<SearchIndexProjectDto> Projects { get; init; } = [];
        public List<SearchIndexSubcontractorDto> Subcontractors { get; init; } = [];
        public List<SearchIndexSubcontractDto> Subcontracts { get; init; } = [];
        public DateTime GeneratedAt { get; init; } = DateTime.UtcNow;
    }

    // ─────────────────────────────────────────────
    // Dashboard DTOs
    // ─────────────────────────────────────────────

    public class DashboardKpis
    {
        public int TotalSubcontracts { get; init; }
        public decimal TotalContractValue { get; init; }
        public int ActiveProjects { get; init; }
        public int HighValueAlerts { get; init; }
        // Extended KPIs for MetricsCards
        public int TotalSubcontractors { get; init; }
        public int TotalTrades { get; init; }
        public int TotalTradeItems { get; init; }
        public int TotalResponsibilities { get; init; }
        public int ActiveSubcontracts { get; init; }
        public int PendingSubcontracts { get; init; }
        public int CompletedSubcontracts { get; init; }
        public int ActiveSubcontractors { get; init; }
        public int InactiveSubcontractors { get; init; }
    }

    public class HighValueAlertDto
    {
        public int Id { get; init; }
        public string ContractNumber { get; init; } = string.Empty;
        public decimal AggregatedTotalValue { get; init; }
        public int AddendumCount { get; init; }
        public string ProjectName { get; init; } = string.Empty;
        public string SubcontractorName { get; init; } = string.Empty;
        public decimal ThresholdAmount { get; init; }
    }

    public class MonthlyPointDto
    {
        public string Month { get; init; } = string.Empty;
        public int Contracts { get; init; }
        public decimal Value { get; init; }
    }

    public class TopProjectDto
    {
        public string Name { get; init; } = string.Empty;
        public decimal Value { get; init; }
        public int Count { get; init; }
    }

    public class TopSubcontractorDto
    {
        public string CompanyName { get; init; } = string.Empty;
        public decimal Value { get; init; }
        public int Count { get; init; }
    }

    public class RecentActivityItemDto
    {
        public int Id { get; init; }
        public string Type { get; init; } = string.Empty;
        public string Title { get; init; } = string.Empty;
        public string Description { get; init; } = string.Empty;
        public string EntityName { get; init; } = string.Empty;
        public DateTime Timestamp { get; init; }
        public string? Status { get; init; }
        public string Route { get; init; } = string.Empty;
    }

    public class ProjectInsightDto
    {
        public int Id { get; init; }
        public string Name { get; init; } = string.Empty;
        public int Progress { get; init; }
        public string Status { get; init; } = string.Empty;
        public int SubcontractsCount { get; init; }
        public decimal TotalValue { get; init; }
    }

    public class DashboardDto
    {
        public DashboardKpis Kpis { get; init; } = new();
        public List<HighValueAlertDto> HighValueAlerts { get; init; } = [];
        public List<MonthlyPointDto> MonthlySeries { get; init; } = [];
        public List<TopProjectDto> TopProjects { get; init; } = [];
        public List<TopSubcontractorDto> TopSubcontractors { get; init; } = [];
        public List<RecentActivityItemDto> RecentActivity { get; init; } = [];
        public List<ProjectInsightDto> ProjectInsights { get; init; } = [];
        public DateTime GeneratedAt { get; init; } = DateTime.UtcNow;
    }

    // ─────────────────────────────────────────────
    // Reports DTOs
    // ─────────────────────────────────────────────

    public class ReportFiltersQuery
    {
        public string? Month { get; set; }
        public string? Quarter { get; set; }
        public string? Year { get; set; }
        public string? Location { get; set; }
        public string? Trade { get; set; }
        public string? ProjectName { get; set; }
        public string? ProjectCode { get; set; }
        public string? Facilities { get; set; }   // comma-separated
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 200;
    }

    public class ReportTableRowDto
    {
        public string Item { get; init; } = string.Empty;
        public string Unit { get; init; } = string.Empty;
        public decimal TotalQuantity { get; init; }
        public decimal AverageRate { get; init; }
        public decimal TotalAmount { get; init; }
        public decimal Wastage { get; init; }
        public int Count { get; init; }
        public string Trade { get; init; } = string.Empty;
        public string ProjectName { get; init; } = string.Empty;
    }

    public class ReportSummaryDto
    {
        public int TotalSubcontracts { get; init; }
        public int CurrentSubcontracts { get; init; }
    }

    public class ReportFilterOptionsDto
    {
        public List<string> Months { get; init; } = [];
        public List<string> Quarters { get; init; } = [];
        public List<string> Years { get; init; } = [];
        public List<string> Trades { get; init; } = [];
        public List<string> Locations { get; init; } = [];
        public List<string> ProjectNames { get; init; } = [];
        public List<string> ProjectCodes { get; init; } = [];
        public List<string> Facilities { get; init; } = [];
    }

    public class ReportPaginationDto
    {
        public int Page { get; init; }
        public int PageSize { get; init; }
        public int Total { get; init; }
        public int TotalPages { get; init; }
    }

    public class ReportResponseDto
    {
        public List<ReportTableRowDto> TableData { get; init; } = [];
        public ReportSummaryDto Summary { get; init; } = new();
        public ReportFilterOptionsDto FilterOptions { get; init; } = new();
        public ReportPaginationDto Pagination { get; init; } = new();
    }

    // ─────────────────────────────────────────────
    // BFF Service
    // ─────────────────────────────────────────────

    public class BffService(WetTradesDbContext db)
    {
        private const decimal HighValueThreshold = 5_000_000m;

        // ── Bootstrap ───────────────────────────────

        public async Task<BootstrapDto> GetBootstrapAsync()
        {
            var projects = await db.Projects
                .AsNoTracking()
                .OrderBy(p => p.name)
                .Select(p => new ProjectDto(p.ID, p.name, p.code, p.location))
                .ToListAsync();

            var subcontractors = await db.Subcontractors
                .AsNoTracking()
                .OrderBy(s => s.companyName)
                .Select(s => new SubcontractorDto(
                    s.ID,
                    s.companyName,
                    s.status,
                    s.representativeName,
                    s.commercialRegistration,
                    s.taxCardNo,
                    s.email,
                    s.phone,
                    s.secondaryphone))
                .ToListAsync();

            var trades = await db.Trades
                .AsNoTracking()
                .OrderBy(t => t.name)
                .Select(t => new TradeDto(t.ID, t.name, t.category, t.description))
                .ToListAsync();

            var tradeItems = await db.TradeItems
                .AsNoTracking()
                .OrderBy(ti => ti.name)
                .Select(ti => new TradeItemDto(ti.ID, ti.tradeId, ti.name, ti.unit, ti.description))
                .ToListAsync();

            var responsibilities = await db.Responsibilities
                .AsNoTracking()
                .OrderBy(r => r.name)
                .Select(r => new ResponsibilityDto(r.ID, r.name, r.category, r.description))
                .ToListAsync();

            return new BootstrapDto
            {
                Projects = projects,
                Subcontractors = subcontractors,
                Trades = trades,
                TradeItems = tradeItems,
                Responsibilities = responsibilities
            };
        }

        public async Task<SearchIndexDto> GetSearchIndexAsync()
        {
            var projects = await db.Projects
                .AsNoTracking()
                .OrderBy(p => p.name)
                .Select(p => new SearchIndexProjectDto(p.ID, p.name, p.location))
                .ToListAsync();

            var subcontractors = await db.Subcontractors
                .AsNoTracking()
                .OrderBy(s => s.companyName)
                .Select(s => new SearchIndexSubcontractorDto(s.ID, s.companyName, s.representativeName))
                .ToListAsync();

            var subcontracts = await db.Subcontracts
                .AsNoTracking()
                .OrderByDescending(s => s.dateOfIssuing ?? s.createdAt)
                .Select(s => new SearchIndexSubcontractDto(s.ID, s.contractNumber, s.projectId))
                .ToListAsync();

            return new SearchIndexDto
            {
                Projects = projects,
                Subcontractors = subcontractors,
                Subcontracts = subcontracts
            };
        }

        // ── Dashboard ───────────────────────────────

        public async Task<DashboardDto> GetDashboardAsync(int monthsBack = 6)
        {
            // Load parent subcontracts with navigations in one DB round-trip
            var parentSubcontracts = await db.Subcontracts
                .AsNoTracking()
                .Include(s => s.project)
                .Include(s => s.subcontractor)
                .Include(s => s.childSubcontracts)
                .Where(s => s.parentSubcontractId == null
                         && (s.contractType == "subcontract" || s.contractType == null))
                .ToListAsync();

            // All subcontracts (including addenda) for raw counts
            var allSubcontractsList = await db.Subcontracts.AsNoTracking().ToListAsync();
            var allSubcontracts = allSubcontractsList.Count;
            var totalValue = parentSubcontracts.Sum(s => s.totalValue ?? 0m);
            var activeProjects = parentSubcontracts.Select(s => s.projectId).Distinct().Count();

            // Extended KPIs
            var totalSubcontractors = await db.Subcontractors.AsNoTracking().CountAsync();
            var totalTrades = await db.Trades.AsNoTracking().CountAsync();
            var totalTradeItems = await db.TradeItems.AsNoTracking().CountAsync();
            var totalResponsibilities = await db.Responsibilities.AsNoTracking().CountAsync();

            var allSubcontractors = await db.Subcontractors.AsNoTracking().ToListAsync();
            var activeSubcontractors = allSubcontractors.Count(s => string.Equals(s.status, "Active", StringComparison.OrdinalIgnoreCase));
            var inactiveSubcontractors = allSubcontractors.Count(s => string.Equals(s.status, "Inactive", StringComparison.OrdinalIgnoreCase));

            var activeSubcontracts = allSubcontractsList.Count(s => string.Equals(s.contractType, "active", StringComparison.OrdinalIgnoreCase) || string.Equals(s.contractType, "approved", StringComparison.OrdinalIgnoreCase));
            var pendingSubcontracts = allSubcontractsList.Count(s => string.Equals(s.contractType, "pending", StringComparison.OrdinalIgnoreCase) || string.Equals(s.contractType, "draft", StringComparison.OrdinalIgnoreCase));
            var completedSubcontracts = allSubcontractsList.Count(s => string.Equals(s.contractType, "completed", StringComparison.OrdinalIgnoreCase) || string.Equals(s.contractType, "closed", StringComparison.OrdinalIgnoreCase));

            // High-value alerts: aggregate parent + child totals
            var highValueAlerts = parentSubcontracts
                .Select(s =>
                {
                    var childSum = s.childSubcontracts.Sum(c => c.totalValue ?? 0m);
                    var aggregated = (s.totalValue ?? 0m) + childSum;
                    return new { s, aggregated, childCount = s.childSubcontracts.Count };
                })
                .Where(x => x.aggregated >= HighValueThreshold)
                .OrderByDescending(x => x.aggregated)
                .Select(x => new HighValueAlertDto
                {
                    Id = x.s.ID,
                    ContractNumber = x.s.contractNumber ?? $"SC-{x.s.ID}",
                    AggregatedTotalValue = x.aggregated,
                    AddendumCount = x.childCount,
                    ProjectName = x.s.project?.name ?? $"Project {x.s.projectId}",
                    SubcontractorName = x.s.subcontractor?.companyName ?? $"Subcontractor {x.s.subcontractorId}",
                    ThresholdAmount = HighValueThreshold
                })
                .ToList();

            // Monthly time series
            var cutoff = DateTime.UtcNow.AddMonths(-monthsBack);
            var allRecent = await db.Subcontracts
                .AsNoTracking()
                .Where(s => s.dateOfIssuing != null && s.dateOfIssuing >= cutoff)
                .Select(s => new { s.dateOfIssuing, s.totalValue })
                .ToListAsync();

            var monthlySeries = Enumerable.Range(0, monthsBack)
                .Select(i => DateTime.UtcNow.AddMonths(-(monthsBack - 1 - i)))
                .Select(d =>
                {
                    var month = d.ToString("MMM");
                    var group = allRecent
                        .Where(s => s.dateOfIssuing!.Value.Month == d.Month && s.dateOfIssuing!.Value.Year == d.Year)
                        .ToList();
                    return new MonthlyPointDto
                    {
                        Month = month,
                        Contracts = group.Count,
                        Value = group.Sum(g => g.totalValue ?? 0m)
                    };
                })
                .ToList();

            // Top projects by value
            var topProjects = parentSubcontracts
                .GroupBy(s => s.project?.name ?? $"Project {s.projectId}")
                .Select(g => new TopProjectDto
                {
                    Name = g.Key,
                    Value = g.Sum(s => s.totalValue ?? 0m),
                    Count = g.Count()
                })
                .Where(p => p.Count > 0 || p.Value > 0)
                .OrderByDescending(p => p.Value)
                .Take(10)
                .ToList();

            // Top subcontractors by value
            var topSubcontractors = parentSubcontracts
                .GroupBy(s => s.subcontractor?.companyName ?? $"Subcontractor {s.subcontractorId}")
                .Select(g => new TopSubcontractorDto
                {
                    CompanyName = g.Key,
                    Value = g.Sum(s => s.totalValue ?? 0m),
                    Count = g.Count()
                })
                .Where(s => s.Count > 0 || s.Value > 0)
                .OrderByDescending(s => s.Value)
                .Take(10)
                .ToList();

            // Recent Activity — latest 10 subcontracts
            var recentActivity = parentSubcontracts
                .OrderByDescending(s => s.dateOfIssuing ?? s.createdAt)
                .Take(10)
                .Select(s => new RecentActivityItemDto
                {
                    Id = s.ID,
                    Type = "subcontract_created",
                    Title = "Subcontract created",
                    Description = $"{s.contractNumber} - {s.project?.name ?? "Unknown Project"}",
                    EntityName = s.subcontractor?.companyName ?? "Unknown Subcontractor",
                    Timestamp = s.dateOfIssuing ?? s.createdAt,
                    Status = s.contractType,
                    Route = $"/subcontracts/{s.ID}"
                })
                .ToList();

            // Project insights — top 5 projects with status
            var projects = await db.Projects.AsNoTracking().ToListAsync();
            var projectInsights = projects.Take(5).Select(p =>
            {
                var projectScs = parentSubcontracts.Where(s => s.projectId == p.ID).ToList();
                var scCount = projectScs.Count;
                var pValue = projectScs.Sum(s => s.totalValue ?? 0m);
                var completedCount = projectScs.Count(s => string.Equals(s.contractType, "completed", StringComparison.OrdinalIgnoreCase));
                var progress = scCount > 0 ? (int)Math.Round(100.0 * completedCount / scCount) : 0;
                var hasCancelled = projectScs.Any(s => string.Equals(s.contractType, "cancelled", StringComparison.OrdinalIgnoreCase));
                var hasPending = projectScs.Any(s => string.Equals(s.contractType, "pending", StringComparison.OrdinalIgnoreCase) || string.Equals(s.contractType, "draft", StringComparison.OrdinalIgnoreCase));
                var status = hasCancelled ? "delayed" : (hasPending && progress < 50) ? "at-risk" : "on-track";
                return new ProjectInsightDto
                {
                    Id = p.ID,
                    Name = p.name,
                    Progress = progress,
                    Status = status,
                    SubcontractsCount = scCount,
                    TotalValue = pValue
                };
            }).ToList();

            return new DashboardDto
            {
                Kpis = new DashboardKpis
                {
                    TotalSubcontracts = allSubcontracts,
                    TotalContractValue = totalValue,
                    ActiveProjects = activeProjects,
                    HighValueAlerts = highValueAlerts.Count,
                    TotalSubcontractors = totalSubcontractors,
                    TotalTrades = totalTrades,
                    TotalTradeItems = totalTradeItems,
                    TotalResponsibilities = totalResponsibilities,
                    ActiveSubcontracts = activeSubcontracts,
                    PendingSubcontracts = pendingSubcontracts,
                    CompletedSubcontracts = completedSubcontracts,
                    ActiveSubcontractors = activeSubcontractors,
                    InactiveSubcontractors = inactiveSubcontractors
                },
                HighValueAlerts = highValueAlerts,
                MonthlySeries = monthlySeries,
                TopProjects = topProjects,
                TopSubcontractors = topSubcontractors,
                RecentActivity = recentActivity,
                ProjectInsights = projectInsights
            };
        }

        // ── Reports ─────────────────────────────────

        public async Task<ReportResponseDto> GetReportSummaryAsync(ReportFiltersQuery filters)
        {
            // Base query: subcontracts with trade items and responsibilities
            var query = db.Subcontracts
                .AsNoTracking()
                .Include(s => s.project)
                .Include(s => s.subcontractor)
                .Include(s => s.subcontractTradeItems)
                    .ThenInclude(sti => sti.tradeItem)
                        .ThenInclude(ti => ti != null ? ti.trade : null)
                .Include(s => s.subcontractResponsibilities)
                    .ThenInclude(sr => sr.responsibility)
                .AsQueryable();

            // Apply filters
            if (!string.IsNullOrEmpty(filters.Year) && filters.Year != "all" && filters.Year != "All"
                && int.TryParse(filters.Year, out var year))
            {
                query = query.Where(s => s.dateOfIssuing != null && s.dateOfIssuing.Value.Year == year);
            }

            if (!string.IsNullOrEmpty(filters.ProjectName) && filters.ProjectName != "all" && filters.ProjectName != "All")
            {
                query = query.Where(s => s.project != null && s.project.name == filters.ProjectName);
            }

            if (!string.IsNullOrEmpty(filters.ProjectCode) && filters.ProjectCode != "all" && filters.ProjectCode != "All")
            {
                query = query.Where(s => s.project != null && s.project.code == filters.ProjectCode);
            }

            if (!string.IsNullOrEmpty(filters.Location) && filters.Location != "all" && filters.Location != "All")
            {
                query = query.Where(s => s.project != null && s.project.location == filters.Location);
            }

            var allSubcontracts = await query.ToListAsync();
            var totalSubcontracts = allSubcontracts.Count;

            // Month filter (applied after load, since month names require parsing)
            var filtered = allSubcontracts;
            if (!string.IsNullOrEmpty(filters.Month) && filters.Month != "all" && filters.Month != "All")
            {
                if (DateTime.TryParseExact(filters.Month, "MMMM",
                    System.Globalization.CultureInfo.InvariantCulture,
                    System.Globalization.DateTimeStyles.None, out var monthDate))
                {
                    filtered = filtered.Where(s => s.dateOfIssuing?.Month == monthDate.Month).ToList();
                }
            }

            // Quarter filter
            if (!string.IsNullOrEmpty(filters.Quarter) && filters.Quarter != "all" && filters.Quarter != "All")
            {
                var quarterMap = new Dictionary<string, int[]>(StringComparer.OrdinalIgnoreCase)
                {
                    { "q1", [1, 2, 3] }, { "q2", [4, 5, 6] },
                    { "q3", [7, 8, 9] }, { "q4", [10, 11, 12] }
                };
                if (quarterMap.TryGetValue(filters.Quarter, out var months))
                    filtered = filtered.Where(s => s.dateOfIssuing != null && months.Contains(s.dateOfIssuing.Value.Month)).ToList();
            }

            // Trade filter
            if (!string.IsNullOrEmpty(filters.Trade) && filters.Trade != "all" && filters.Trade != "All")
            {
                filtered = filtered.Where(s => s.subcontractTradeItems
                    .Any(sti => sti.tradeItem?.trade?.name == filters.Trade)).ToList();
            }

            // Facilities (responsibilities) filter
            var facilityList = (filters.Facilities ?? string.Empty)
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Where(f => f != "All")
                .ToList();
            if (facilityList.Count > 0)
            {
                filtered = filtered.Where(s => s.subcontractResponsibilities
                    .Any(sr => sr.responsibility != null && facilityList.Contains(sr.responsibility.name))).ToList();
            }

            var currentSubcontracts = filtered.Count;

            // Build report table rows — one row per trade item
            var rowList = filtered
                .SelectMany(s => s.subcontractTradeItems, (s, sti) => new
                {
                    ItemName = sti.tradeItem?.name ?? "Unknown Item",
                    Unit = sti.tradeItem?.unit ?? "",
                    TradeName = sti.tradeItem?.trade?.name ?? "Unknown Trade",
                    ProjectName = s.project?.name ?? "",
                    sti.quantity,
                    sti.unitPrice,
                    sti.totalPrice,
                    sti.wastagePercentage
                })
                .GroupBy(x => new { x.ItemName, x.Unit, x.TradeName, x.ProjectName })
                .Select(g => new ReportTableRowDto
                {
                    Item = g.Key.ItemName,
                    Unit = g.Key.Unit,
                    Trade = g.Key.TradeName,
                    ProjectName = g.Key.ProjectName,
                    TotalQuantity = g.Sum(x => x.quantity ?? 0m),
                    AverageRate = g.Count() > 0 ? g.Where(x => x.unitPrice > 0).Average(x => x.unitPrice ?? 0m) : 0m,
                    TotalAmount = g.Sum(x => x.totalPrice ?? 0m),
                    Wastage = g.Count() > 0 ? g.Average(x => x.wastagePercentage ?? 0m) : 0m,
                    Count = g.Count()
                })
                .OrderByDescending(r => r.TotalAmount)
                .ToList();

            // Pagination
            var total = rowList.Count;
            var page = Math.Max(1, filters.Page);
            var pageSize = Math.Clamp(filters.PageSize, 1, 1000);
            var paged = rowList.Skip((page - 1) * pageSize).Take(pageSize).ToList();

            // Filter options from ALL (unfiltered) subcontracts
            var filterOptions = BuildFilterOptions(allSubcontracts);

            return new ReportResponseDto
            {
                TableData = paged,
                Summary = new ReportSummaryDto
                {
                    TotalSubcontracts = totalSubcontracts,
                    CurrentSubcontracts = currentSubcontracts
                },
                FilterOptions = filterOptions,
                Pagination = new ReportPaginationDto
                {
                    Page = page,
                    PageSize = pageSize,
                    Total = total,
                    TotalPages = (int)Math.Ceiling((double)total / pageSize)
                }
            };
        }

        private static ReportFilterOptionsDto BuildFilterOptions(List<Subcontract> subcontracts)
        {
            var months = subcontracts
                .Where(s => s.dateOfIssuing != null)
                .Select(s => s.dateOfIssuing!.Value.ToString("MMMM"))
                .Distinct().OrderBy(m => DateTime.ParseExact(m, "MMMM",
                    System.Globalization.CultureInfo.InvariantCulture).Month)
                .ToList();

            var years = subcontracts
                .Where(s => s.dateOfIssuing != null)
                .Select(s => s.dateOfIssuing!.Value.Year.ToString())
                .Distinct().OrderByDescending(y => y)
                .Prepend("all").ToList();

            var trades = subcontracts
                .SelectMany(s => s.subcontractTradeItems)
                .Select(sti => sti.tradeItem?.trade?.name)
                .Where(n => n != null)
                .Distinct().OrderBy(t => t)
                .Prepend("all")
                .Select(t => t!)
                .ToList();

            var locations = subcontracts
                .Select(s => s.project?.location)
                .Where(l => !string.IsNullOrEmpty(l))
                .Distinct().OrderBy(l => l)
                .Prepend("all")
                .Select(l => l!)
                .ToList();

            var projectNames = subcontracts
                .Select(s => s.project?.name)
                .Where(n => !string.IsNullOrEmpty(n))
                .Distinct().OrderBy(n => n)
                .Prepend("all")
                .Select(n => n!)
                .ToList();

            var projectCodes = subcontracts
                .Select(s => s.project?.code)
                .Where(c => !string.IsNullOrEmpty(c))
                .Distinct().OrderBy(c => c)
                .Prepend("all")
                .Select(c => c!)
                .ToList();

            var facilities = subcontracts
                .SelectMany(s => s.subcontractResponsibilities)
                .Select(sr => sr.responsibility?.name)
                .Where(n => !string.IsNullOrEmpty(n))
                .Distinct().OrderBy(n => n)
                .Prepend("all")
                .Select(n => n!)
                .ToList();

            return new ReportFilterOptionsDto
            {
                Months = months,
                Quarters = ["all", "Q1", "Q2", "Q3", "Q4"],
                Years = years,
                Trades = trades,
                Locations = locations,
                ProjectNames = projectNames,
                ProjectCodes = projectCodes,
                Facilities = facilities
            };
        }
        // ── High-Value Alerts ────────────────────────────────────────────

        /// <summary>
        /// Returns subcontracts whose aggregated value (parent + addenda) exceeds 5M EGP.
        /// Used by the Alerts page and sidebar badge without requiring the full
        /// heavy subcontracts payload to be loaded on the frontend.
        /// </summary>
        public async Task<List<HighValueAlertDto>> GetHighValueAlertsAsync()
        {
            var parentSubcontracts = await db.Subcontracts
                .AsNoTracking()
                .Include(s => s.project)
                .Include(s => s.subcontractor)
                .Include(s => s.childSubcontracts)
                .Where(s => s.parentSubcontractId == null
                         && (s.contractType == "subcontract" || s.contractType == null))
                .ToListAsync();

            return parentSubcontracts
                .Select(s =>
                {
                    var childSum = s.childSubcontracts.Sum(c => c.totalValue ?? 0m);
                    var aggregated = (s.totalValue ?? 0m) + childSum;
                    return new { s, aggregated, childCount = s.childSubcontracts.Count };
                })
                .Where(x => x.aggregated >= HighValueThreshold)
                .OrderByDescending(x => x.aggregated)
                .Select(x => new HighValueAlertDto
                {
                    Id = x.s.ID,
                    ContractNumber = x.s.contractNumber ?? $"SC-{x.s.ID}",
                    AggregatedTotalValue = x.aggregated,
                    AddendumCount = x.childCount,
                    ProjectName = x.s.project?.name ?? $"Project {x.s.projectId}",
                    SubcontractorName = x.s.subcontractor?.companyName ?? $"Subcontractor {x.s.subcontractorId}",
                    ThresholdAmount = HighValueThreshold
                })
                .ToList();
        }
    }
}
