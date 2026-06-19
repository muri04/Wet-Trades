import { SubcontractWithDetails, ReportFilters } from "@/types/report";

const monthNames = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

const isAll = (value: string | string[] | undefined | null) => {
  if (!value) return true;
  if (Array.isArray(value)) return value.length === 0;
  return typeof value === "string" && value.toLowerCase() === "all";
};

export function filterSubcontracts(
  subcontracts: SubcontractWithDetails[],
  filters: ReportFilters
): SubcontractWithDetails[] {
  console.log("=== STARTING FILTER PROCESS ===");
  console.log("Applied filters:", filters);
  console.log("Total subcontracts before filtering:", subcontracts.length);

  const filtered = subcontracts.filter((subcontract) => {
    console.log(
      `\n--- Processing Subcontract ${subcontract.contractNumber} ---`
    );

    // Months filter (multi-select)
    if (filters.months.length > 0) {
      if (!subcontract.dateOfIssuing) {
        console.log(`❌ Months filter failed: missing date`);
        return false;
      }

      const subcontractMonthName =
        monthNames[new Date(subcontract.dateOfIssuing).getMonth()];
      if (
        !filters.months
          .map((m) => m.toLowerCase())
          .includes(subcontractMonthName)
      ) {
        console.log(
          `❌ Months filter failed: expected one of ${filters.months}, got ${subcontractMonthName}`
        );
        return false;
      }
    }

    // Quarter filter
    if (!isAll(filters.quarter)) {
      if (!subcontract.dateOfIssuing) {
        console.log(`❌ Quarter filter failed: missing date`);
        return false;
      }

      const month = new Date(subcontract.dateOfIssuing).getMonth();
      let quarter = "";
      if (month >= 0 && month <= 2) quarter = "q1";
      else if (month >= 3 && month <= 5) quarter = "q2";
      else if (month >= 6 && month <= 8) quarter = "q3";
      else quarter = "q4";

      if (quarter !== filters.quarter.toLowerCase()) {
        console.log(
          `❌ Quarter filter failed: expected ${filters.quarter}, got ${quarter}`
        );
        return false;
      }
    }

    // Year filter
    if (!isAll(filters.year)) {
      if (subcontract.dateOfIssuing) {
        const subcontractYear = new Date(subcontract.dateOfIssuing)
          .getFullYear()
          .toString();
        if (subcontractYear !== filters.year) {
          console.log(
            `❌ Year filter failed: expected ${filters.year}, got ${subcontractYear}`
          );
          return false;
        }
      }
    }

    // Location filter (only active when present data is by location)
    if (
      filters.presentData === "by-location" &&
      filters.location !== "all" &&
      filters.location !== "All"
    ) {
      if (subcontract.projects?.location !== filters.location) {
        console.log(
          `❌ Location filter failed: expected ${filters.location}, got ${subcontract.projects?.location}`
        );
        return false;
      }
    }

    // Trade filter
    if (filters.trades !== "all" && filters.trades !== "All") {
      const hasMatchingTrade = subcontract.subcontractTradeItems?.some(
        (item) => item.tradeItems?.trades?.name === filters.trades
      );
      if (!hasMatchingTrade) {
        console.log(
          `❌ Trade filter failed: no matching trade ${filters.trades}`
        );
        return false;
      }
    }

    // Facilities filter - STRICT AND LOGIC: ALL selected facilities must be present
    if (filters.facilities.length > 0) {
      console.log(`🔍 FACILITIES FILTER - STRICT AND MODE`);
      console.log(
        `Selected facilities (${filters.facilities.length}):`,
        filters.facilities
      );

      // Get all responsibility names for this subcontract
      const subcontractFacilities =
        subcontract.subcontractResponsibilities
          ?.map((resp) => resp.responsibilities?.name)
          .filter((name) => name != null) || [];

      console.log(
        `Subcontract ${subcontract.contractNumber} has facilities:`,
        subcontractFacilities
      );

      // Check that ALL selected facilities are present (strict AND logic)
      for (const selectedFacility of filters.facilities) {
        const isPresent = subcontractFacilities.includes(selectedFacility);
        console.log(
          `  - Checking facility "${selectedFacility}": ${
            isPresent ? "✅ PRESENT" : "❌ MISSING"
          }`
        );

        if (!isPresent) {
          console.log(
            `❌ FACILITIES FILTER FAILED: Missing facility "${selectedFacility}"`
          );
          return false;
        }
      }

      console.log(
        `✅ FACILITIES FILTER PASSED: All ${filters.facilities.length} facilities are present`
      );
    }

    // Project name filter (only active when present data is by project and projectFilterType is 'name')
    if (
      filters.presentData === "by-project" &&
      filters.projectFilterType === "name" &&
      filters.projectName !== "all" &&
      filters.projectName !== "All"
    ) {
      if (subcontract.projects?.name !== filters.projectName) {
        console.log(
          `❌ Project name filter failed: expected ${filters.projectName}, got ${subcontract.projects?.name}`
        );
        return false;
      }
    }

    // Project code filter (only active when present data is by project and projectFilterType is 'code')
    if (
      filters.presentData === "by-project" &&
      filters.projectFilterType === "code" &&
      filters.projectCode !== "all" &&
      filters.projectCode !== "All"
    ) {
      if (subcontract.projects?.code !== filters.projectCode) {
        console.log(
          `❌ Project code filter failed: expected ${filters.projectCode}, got ${subcontract.projects?.code}`
        );
        return false;
      }
    }

    console.log(
      `✅ Subcontract ${subcontract.contractNumber} passed all filters`
    );
    return true;
  });

  console.log("\n=== FILTER RESULTS ===");
  console.log("Filtered subcontracts count:", filtered.length);
  console.log(
    "Filtered subcontract IDs:",
    filtered.map((s) => s.contractNumber)
  );
  console.log("=== END FILTER PROCESS ===\n");

  return filtered;
}
