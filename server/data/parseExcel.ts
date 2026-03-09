import path from "path";
import fs from "fs";
import XLSX from "xlsx";
const { readFile, utils: xlsxUtils } = XLSX;

export interface ProspectRecord {
  accountName: string;
  country: string;
  region: string;
  industry: string;
  broaderIndustry: string;
  sapInstallBase: string;
  migrationTarget: string;
  nttCustomer: string;
  parentCompany: string;
  parentCountry: string;
  revenue: number;
  revenueSegment: string;
  segment: string;
}

export interface CustomerRecord {
  groupId: string;
  groupName: string;
  city: string;
  industry: string;
  industryGroup: string;
  sicCode: string;
  sicGroup: string;
  tshirtSize: string;
  revenue: number;
  employees: number;
}

function normalizeMigrationTarget(val: string | undefined): string {
  if (!val) return "Unknown";
  const v = val.toString().trim().toLowerCase();
  if (v.includes("migration target")) return "Migration Target";
  if (v.includes("managed service") || v.includes("ms potential")) return "Managed Services Potential";
  if (v.includes("no sap")) return "No SAP Install Base";
  if (v.includes("low potential")) return "Low Potential";
  return val.toString().trim();
}

function normalizeSAPInstall(val: string | undefined): string {
  if (!val) return "Unknown";
  const v = val.toString().trim().toLowerCase();
  if (v.includes("yes") || v === "sap install base" || v.includes("migration")) return "Yes";
  if (v.includes("no")) return "No";
  return val.toString().trim();
}

function normalizeNTTCustomer(val: string | undefined): string {
  if (!val) return "Unknown";
  const v = val.toString().trim().toLowerCase();
  if (v.includes("customer") && !v.includes("nnn")) return "Existing Customer";
  if (v.includes("nnn") || v.includes("net new")) return "Net New Name";
  return val.toString().trim();
}

export function parseAllProspects(): ProspectRecord[] {
  const basePath = path.resolve(process.cwd(), "attached_assets");
  const prospects: ProspectRecord[] = [];

  // Singapore LE
  try {
    const sgWb = readFile(path.join(basePath, "SG_Account_Planning_LE_Prospects_-_TAM_2_1773038557334.xlsx"));
    const sgSheet = sgWb.Sheets["SG Prospects - LE"];
    if (sgSheet) {
      const sgData = xlsxUtils.sheet_to_json(sgSheet) as any[];
      sgData.forEach((row: any) => {
        if (row["Account Name"]) {
          prospects.push({
            accountName: row["Account Name"] || "",
            country: "Singapore",
            region: "APAC",
            industry: row["Industry"] || "",
            broaderIndustry: row["Industry"] || "",
            sapInstallBase: normalizeSAPInstall(row["SAP Install Base [Yes/No]"]),
            migrationTarget: normalizeMigrationTarget(row["Migration Target vs Managed Services Potential"]),
            nttCustomer: normalizeNTTCustomer(row["NTT Data Inc. Existing Customer vs NNN"]),
            parentCompany: row["Global Ultimate Company"] || "",
            parentCountry: row["Global Entity/Parent Location"] || "",
            revenue: row["Company Turnover [USD]"] || 0,
            revenueSegment: row["Customer Segment"] || "Large Enterprise",
            segment: "Large Enterprise",
          });
        }
      });
    }
  } catch (e) { console.error("Error parsing SG:", e); }

  // Malaysia LE
  try {
    const myWb = readFile(path.join(basePath, "SAP_LE_SME_Target_Customer_Analysis_-_Malaysia_2_1773038557334.xlsx"));
    const mySheet = myWb.Sheets["LE"];
    if (mySheet) {
      const myData = xlsxUtils.sheet_to_json(mySheet) as any[];
      myData.forEach((row: any) => {
        if (row["Local Company  Name"]) {
          const sapLocal = row["SAP Install Base [Yse/No?] - Local"] || "";
          prospects.push({
            accountName: row["Local Company  Name"] || "",
            country: "Malaysia",
            region: "APAC",
            industry: row["Industry"] || "",
            broaderIndustry: row["Industry"] || "",
            sapInstallBase: normalizeSAPInstall(sapLocal),
            migrationTarget: normalizeMigrationTarget(sapLocal),
            nttCustomer: normalizeNTTCustomer(row["NTT Data Inc. Customer/NNN"]),
            parentCompany: row["Global Ultimate DUNS Name (Parent Group)"] || "",
            parentCountry: row["Global Ultimate Country"] || "",
            revenue: row["Group Revenue"] || 0,
            revenueSegment: "Large Enterprise",
            segment: "Large Enterprise",
          });
        }
      });
    }
  } catch (e) { console.error("Error parsing MY:", e); }

  // Indonesia
  try {
    const idWb = readFile(path.join(basePath, "ID_Account_Planning_LE_Prospects_-_TAM_v2_2_1773038557334.xlsx"));
    const idSheet = idWb.Sheets["Main"];
    if (idSheet) {
      const idData = xlsxUtils.sheet_to_json(idSheet) as any[];
      idData.forEach((row: any) => {
        if (row["Target Account Name"]) {
          prospects.push({
            accountName: row["Target Account Name"] || "",
            country: "Indonesia",
            region: "APAC",
            industry: row["Industry"] || "",
            broaderIndustry: row["Broad Industry"] || row["Industry"] || "",
            sapInstallBase: normalizeSAPInstall(row["ECC Istall Base? "]),
            migrationTarget: normalizeMigrationTarget(row["ECC Istall Base? "]),
            nttCustomer: normalizeNTTCustomer(row["NTT DATA Inc. - Customer vs NNN"]),
            parentCompany: row["Global Parent"] || "",
            parentCountry: row["Parent HQ"] || "",
            revenue: row["Turnover USD"] || 0,
            revenueSegment: row["Revenue Segmentation / Target Account Category"] || "",
            segment: "Large Enterprise",
          });
        }
      });
    }
  } catch (e) { console.error("Error parsing ID:", e); }

  // Australia (ANZ)
  try {
    const auWb = readFile(path.join(basePath, "AU_Account_Planning_LE_Prospects_-_TAM.v2_2_1773038557334.xlsx"));
    const auSheet = auWb.Sheets["LE List"];
    if (auSheet) {
      const auData = xlsxUtils.sheet_to_json(auSheet) as any[];
      auData.forEach((row: any) => {
        if (row["Account Name"]) {
          prospects.push({
            accountName: row["Account Name"] || "",
            country: "Australia/NZ",
            region: "ANZ",
            industry: row["Industry"] || "",
            broaderIndustry: row["Broader Industry Segment"] || row["Industry"] || "",
            sapInstallBase: normalizeSAPInstall(row["SAP Install Base[Post Feedback]"]),
            migrationTarget: normalizeMigrationTarget(row["Migration Target vs MS Potential"]),
            nttCustomer: normalizeNTTCustomer(row["NTT Data Inc. Customer vs NNN?"]),
            parentCompany: row["Parent Ultimate Company"] || "",
            parentCountry: row["Global Ultimate Country"] || "",
            revenue: row["Group Revenue"] || 0,
            revenueSegment: row["Revenue Segmentation"] || "",
            segment: "Large Enterprise",
          });
        }
      });
    }
  } catch (e) { console.error("Error parsing AU:", e); }

  return prospects;
}

export function parseNTTCustomers(): CustomerRecord[] {
  const basePath = path.resolve(process.cwd(), "attached_assets");
  const customers: CustomerRecord[] = [];

  try {
    const wb = readFile(path.join(basePath, "Mining_Meister_20260309_NTT_Customers_1773038557335.xlsx"));
    const ws = wb.Sheets["SAPUI5 Export"];
    if (ws) {
      const data = xlsxUtils.sheet_to_json(ws) as any[];
      data.forEach((row: any) => {
        if (row["Group Name"]) {
          customers.push({
            groupId: row["Group-ID"] || "",
            groupName: row["Group Name"] || "",
            city: row["City"] || "",
            industry: row["Mastercode (Group)"] || "",
            industryGroup: row["Mastercode (Group)"] || "",
            sicCode: row["SIC Code"] || "",
            sicGroup: row["SIC (Group)"] || "",
            tshirtSize: row["T-shirt size (revenue & employees)"] || "",
            revenue: row["Group Revenue"] || 0,
            employees: row["Number of Employees"] || 0,
          });
        }
      });
    }
  } catch (e) { console.error("Error parsing customers:", e); }

  return customers;
}

export function generateAnalytics(prospects: ProspectRecord[], customers: CustomerRecord[]) {
  const countryStats = new Map<string, { total: number; migrationTarget: number; managedServices: number; noSAP: number; nttCustomer: number; newName: number }>();
  const industryStats = new Map<string, { total: number; migrationTarget: number; countries: Set<string> }>();

  prospects.forEach(p => {
    const cs = countryStats.get(p.country) || { total: 0, migrationTarget: 0, managedServices: 0, noSAP: 0, nttCustomer: 0, newName: 0 };
    cs.total++;
    if (p.migrationTarget === "Migration Target") cs.migrationTarget++;
    if (p.migrationTarget === "Managed Services Potential") cs.managedServices++;
    if (p.migrationTarget === "No SAP Install Base") cs.noSAP++;
    if (p.nttCustomer === "Existing Customer") cs.nttCustomer++;
    if (p.nttCustomer === "Net New Name") cs.newName++;
    countryStats.set(p.country, cs);

    const ind = p.broaderIndustry || p.industry || "Other";
    const is = industryStats.get(ind) || { total: 0, migrationTarget: 0, countries: new Set<string>() };
    is.total++;
    if (p.migrationTarget === "Migration Target") is.migrationTarget++;
    is.countries.add(p.country);
    industryStats.set(ind, is);
  });

  const customerIndustries = new Map<string, number>();
  customers.forEach(c => {
    const ind = c.industryGroup || "Other";
    customerIndustries.set(ind, (customerIndustries.get(ind) || 0) + 1);
  });

  return {
    totalProspects: prospects.length,
    totalCustomers: customers.length,
    countryBreakdown: Array.from(countryStats.entries()).map(([country, stats]) => ({
      country,
      ...stats,
    })),
    industryBreakdown: Array.from(industryStats.entries())
      .sort((a, b) => b[1].total - a[1].total)
      .slice(0, 20)
      .map(([industry, stats]) => ({
        industry,
        total: stats.total,
        migrationTarget: stats.migrationTarget,
        countries: Array.from(stats.countries),
      })),
    customerIndustries: Array.from(customerIndustries.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([industry, count]) => ({ industry, count })),
    migrationSummary: {
      migrationTarget: prospects.filter(p => p.migrationTarget === "Migration Target").length,
      managedServices: prospects.filter(p => p.migrationTarget === "Managed Services Potential").length,
      noSAP: prospects.filter(p => p.migrationTarget === "No SAP Install Base").length,
      other: prospects.filter(p => !["Migration Target", "Managed Services Potential", "No SAP Install Base"].includes(p.migrationTarget)).length,
    },
    nttRelationship: {
      existingCustomer: prospects.filter(p => p.nttCustomer === "Existing Customer").length,
      netNewName: prospects.filter(p => p.nttCustomer === "Net New Name").length,
      unknown: prospects.filter(p => p.nttCustomer === "Unknown").length,
    },
  };
}
