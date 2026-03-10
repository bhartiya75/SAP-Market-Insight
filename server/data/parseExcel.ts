import path from "path";
import fs from "fs";
import zlib from "zlib";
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
  sourceTier?: string;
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

export interface AMSCustomerRecord {
  nttCustomerName: string;
  sapCustomerName: string;
  erpCustomerId: string;
  country: string;
  moveAccount: string;
  pipelineSAPCRM: string;
  customerSegment: string;
  moveToCloud: string;
  amsContractValue: number;
  compete: string;
  category: string;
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

function normalizeAMSCountry(val: string): string {
  if (!val) return "Unknown";
  const v = val.trim();
  if (v === "BU Malaysia") return "Malaysia";
  return v;
}

function parseAMSContractValue(val: string | number | undefined): number {
  if (!val) return 0;
  if (typeof val === "number") return val;
  const cleaned = val.toString().replace(/\./g, "").replace(",", ".").trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

export function parseAllProspects(): ProspectRecord[] {
  const basePath = path.resolve(process.cwd(), "attached_assets");
  const prospects: ProspectRecord[] = [];

  try {
    const sgWb = readFile(path.join(basePath, "SG_Account_Planning_LE_Prospects_SAP_19012026_1773109749048.xlsx"));
    const sgSheet = sgWb.Sheets["SAP RISE and Cloud Services"];
    if (sgSheet) {
      const sgData = xlsxUtils.sheet_to_json(sgSheet) as any[];
      sgData.forEach((row: any) => {
        if (row["Account Name"]) {
          const nttUrgency = (row["NTT Urgency"] || "").toString().trim();
          prospects.push({
            accountName: row["Account Name"] || "",
            country: "Singapore",
            region: "APAC",
            industry: row["Industry"] || "",
            broaderIndustry: row["Industry"] || "",
            sapInstallBase: normalizeSAPInstall(row["SAP Install Base [Yes/No]"]),
            migrationTarget: normalizeMigrationTarget(row["Migration Target vs Managed Services Potential"]),
            nttCustomer: "Net New Name",
            parentCompany: row["Global Ultimate Company"] || "",
            parentCountry: "",
            revenue: row["Company Turnover [USD]"] || 0,
            revenueSegment: "Large Enterprise",
            segment: "Large Enterprise",
            sourceTier: nttUrgency || undefined,
          });
        }
      });
    }
  } catch (e) { console.error("Error parsing SG:", e); }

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

  const sapOnly = prospects.filter(p => p.sapInstallBase === "Yes");
  console.log(`Parsed ${prospects.length} total prospects, ${sapOnly.length} with SAP Install Base`);
  return sapOnly;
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

function extractPPTXSlideTexts(filePath: string): Map<number, string[]> {
  const buf = fs.readFileSync(filePath);
  const slideTexts = new Map<number, string[]>();

  let offset = 0;
  const zipFiles: { name: string; compMethod: number; compSize: number; dataStart: number }[] = [];
  while (offset < buf.length - 4) {
    const sig = buf.readUInt32LE(offset);
    if (sig !== 0x04034b50) break;
    const compMethod = buf.readUInt16LE(offset + 8);
    const compSize = buf.readUInt32LE(offset + 18);
    const nameLen = buf.readUInt16LE(offset + 26);
    const extraLen = buf.readUInt16LE(offset + 28);
    const name = buf.slice(offset + 30, offset + 30 + nameLen).toString("utf8");
    const dataStart = offset + 30 + nameLen + extraLen;
    zipFiles.push({ name, compMethod, compSize, dataStart });
    offset = dataStart + compSize;
  }

  for (const f of zipFiles) {
    const match = f.name.match(/^ppt\/slides\/slide(\d+)\.xml$/);
    if (!match) continue;
    const slideNum = parseInt(match[1]);
    let data = buf.slice(f.dataStart, f.dataStart + f.compSize);
    if (f.compMethod === 8) {
      try { data = zlib.inflateRawSync(data); } catch { continue; }
    }
    const xml = data.toString("utf8");
    const texts: string[] = [];
    const re = /<a:t>([^<]+)<\/a:t>/g;
    let m;
    while ((m = re.exec(xml)) !== null) {
      texts.push(m[1]);
    }
    if (texts.length > 0) {
      slideTexts.set(slideNum, texts);
    }
  }
  return slideTexts;
}

function parseMatchedCustomerSlide(texts: string[]): AMSCustomerRecord[] {
  const records: AMSCustomerRecord[] = [];
  const joined = texts.join(" | ");

  const hasHeaders = joined.includes("NTT-D Customer Name") && joined.includes("SAP Customer name");
  if (!hasHeaders) return records;

  let headerIdx = -1;
  for (let i = 0; i < texts.length; i++) {
    if (texts[i].trim() === "NTT-D Customer Name") {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx === -1) return records;

  const headerTexts = texts.slice(headerIdx - 1, headerIdx + 10);
  const hasCompete = headerTexts.some(t => t.includes("Compete"));
  const hasMoveToCloud = headerTexts.some(t => t.includes("Move to Cloud"));
  const hasCustomerSegment = headerTexts.some(t => t.includes("Customer Segment"));

  let i = headerIdx;
  while (i < texts.length && !texts[i].includes("NTT-D AMS Contract Value") && !texts[i].includes("AMS Contract Value")) {
    i++;
  }
  if (i >= texts.length) return records;
  i++;

  const countries = ["Australia", "BU Malaysia", "India", "Indonesia", "Singapore", "Thailand"];
  let currentCountry = "";

  while (i < texts.length) {
    const t = texts[i]?.trim();
    if (!t || t === "Continue" || t === "Back" || t.includes("Back to") || t.includes("Presentation") || t.includes("Key ") || t.includes("Actions")) break;

    if (countries.includes(t)) {
      currentCountry = t;
      i++;
      continue;
    }

    if (currentCountry && t.length > 1) {
      const nttName = t;
      const sapName = (texts[i + 1] || "").trim();
      const erpId = (texts[i + 2] || "").trim();
      const moveAccount = (texts[i + 3] || "").trim();
      const pipeline = (texts[i + 4] || "").trim();

      let fieldOffset = 5;
      let compete = "";
      let customerSegment = "";
      let moveToCloud = "";

      if (hasCompete && !hasCustomerSegment) {
        compete = (texts[i + 5] || "").trim();
        fieldOffset = 6;
      } else if (hasCustomerSegment) {
        customerSegment = (texts[i + 5] || "").trim();
        moveToCloud = (texts[i + 6] || "").trim();
        fieldOffset = 7;
      } else if (hasMoveToCloud) {
        moveToCloud = (texts[i + 5] || "").trim();
        fieldOffset = 6;
      }

      const contractValStr = (texts[i + fieldOffset] || "0").trim();

      if (erpId && /^\d+$/.test(erpId)) {
        records.push({
          nttCustomerName: nttName,
          sapCustomerName: sapName,
          erpCustomerId: erpId,
          country: normalizeAMSCountry(currentCountry),
          moveAccount: moveAccount === "Yes" ? "Yes" : "No",
          pipelineSAPCRM: pipeline === "Yes" ? "Yes" : "No",
          customerSegment: customerSegment || "Unknown",
          moveToCloud: moveToCloud === "Yes" ? "Yes" : "No",
          amsContractValue: parseAMSContractValue(contractValStr),
          compete: compete === "Yes" ? "Yes" : "No",
          category: "Matched",
        });
        i += fieldOffset + 1;
      } else {
        i++;
      }
    } else {
      i++;
    }
  }
  return records;
}

function parseUniqueCustomerSlide(texts: string[]): AMSCustomerRecord[] {
  const records: AMSCustomerRecord[] = [];
  const joined = texts.join(" | ");

  const hasCustomerName = joined.includes("Customer name") || joined.includes("Customer Name");
  if (!hasCustomerName) return records;

  let i = 0;
  while (i < texts.length) {
    if (texts[i]?.trim() === "AMS Contract value" || texts[i]?.trim() === "AMS Contract Value") {
      i++;
      break;
    }
    i++;
  }
  if (i >= texts.length) return records;

  const sizes = ["XL", "Large", "Medium", "Small"];
  const countries = ["Australia", "BU Malaysia", "India", "Indonesia", "Singapore", "Thailand"];
  const stopWords = ["Continue", "Back", "Presentation", "Total"];

  while (i < texts.length) {
    const t = texts[i]?.trim();
    if (!t) { i++; continue; }
    if (t.includes("Back to") || t === "Presentation") break;
    if (t.includes("Total") && !countries.includes(t)) { i++; continue; }
    if (t === " Total" || /^\d/.test(t) && t.includes(".") && !countries.includes(t)) { i++; continue; }

    let size = "";
    let countryIdx = i;

    if (sizes.includes(t)) {
      size = t;
      countryIdx = i + 1;
    }

    const country = (texts[countryIdx] || "").trim();
    if (countries.includes(country)) {
      const customerName = (texts[countryIdx + 1] || "").trim();
      const pipeline = (texts[countryIdx + 2] || "").trim();
      const contractVal = (texts[countryIdx + 3] || "0").trim();

      if (customerName.length > 1 && !sizes.includes(customerName) && !countries.includes(customerName) && !stopWords.some(s => customerName.includes(s))) {
        let segment = "Corporate";
        if (size === "XL" || size === "Large") segment = "Enterprise";
        else if (size === "Medium") segment = "Corporate";
        else if (size === "Small") segment = "Corporate";

        records.push({
          nttCustomerName: customerName,
          sapCustomerName: "",
          erpCustomerId: "",
          country: normalizeAMSCountry(country),
          moveAccount: "No",
          pipelineSAPCRM: pipeline === "Yes" ? "Yes" : "No",
          customerSegment: segment,
          moveToCloud: "No",
          amsContractValue: parseAMSContractValue(contractVal),
          compete: "No",
          category: "NTT Unique",
        });
        i = countryIdx + 4;
      } else {
        i++;
      }
    } else {
      i++;
    }
  }
  return records;
}

export function parseAMSCustomers(): AMSCustomerRecord[] {
  const basePath = path.resolve(process.cwd(), "attached_assets");
  const filePath = path.join(basePath, "NTT_AMS_Customer_GTM_Motion_1773041158405.pptx");

  if (!fs.existsSync(filePath)) {
    console.error("AMS PPTX file not found");
    return [];
  }

  const slideTexts = extractPPTXSlideTexts(filePath);
  const allRecords: AMSCustomerRecord[] = [];

  for (let slideNum = 7; slideNum <= 33; slideNum++) {
    const texts = slideTexts.get(slideNum);
    if (!texts) continue;
    const joined = texts.join(" ");
    const isUnique = joined.includes("NTT-D Unique") || joined.includes("NTT-Data Unique");
    const isMatched = joined.includes("NTT-D + SAP Matched");

    if (isUnique) {
      const records = parseUniqueCustomerSlide(texts);
      allRecords.push(...records);
    } else if (isMatched) {
      const records = parseMatchedCustomerSlide(texts);
      allRecords.push(...records);
    }
  }

  const seen = new Set<string>();
  const deduped = allRecords.filter(r => {
    const key = `${r.nttCustomerName}|${r.erpCustomerId || ''}|${r.country}|${r.category}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  console.log(`Parsed ${deduped.length} AMS customers (${deduped.filter(r => r.category === "Matched").length} matched, ${deduped.filter(r => r.category === "NTT Unique").length} unique)`);
  return deduped;
}

export function generateAnalytics(prospects: ProspectRecord[], customers: CustomerRecord[], amsCustomers?: AMSCustomerRecord[]) {
  const countryStats = new Map<string, { total: number; migrationTarget: number; managedServices: number; nttCustomer: number; newName: number }>();
  const industryStats = new Map<string, { total: number; migrationTarget: number; countries: Set<string> }>();

  prospects.forEach(p => {
    const cs = countryStats.get(p.country) || { total: 0, migrationTarget: 0, managedServices: 0, nttCustomer: 0, newName: 0 };
    cs.total++;
    if (p.migrationTarget === "Migration Target") cs.migrationTarget++;
    if (p.migrationTarget === "Managed Services Potential") cs.managedServices++;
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

  const ams = amsCustomers || [];
  const amsMatched = ams.filter(a => a.category === "Matched");
  const amsUnique = ams.filter(a => a.category === "NTT Unique");
  const amsTotalContractValue = ams.reduce((s, a) => s + a.amsContractValue, 0);
  const amsMovedToCloud = amsMatched.filter(a => a.moveToCloud === "Yes").length;
  const amsNotMovedToCloud = amsMatched.filter(a => a.moveToCloud === "No").length;
  const amsByCountry = new Map<string, { count: number; contractValue: number }>();
  ams.forEach(a => {
    const cs = amsByCountry.get(a.country) || { count: 0, contractValue: 0 };
    cs.count++;
    cs.contractValue += a.amsContractValue;
    amsByCountry.set(a.country, cs);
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
      other: prospects.filter(p => !["Migration Target", "Managed Services Potential"].includes(p.migrationTarget)).length,
    },
    nttRelationship: {
      existingCustomer: prospects.filter(p => p.nttCustomer === "Existing Customer").length,
      netNewName: prospects.filter(p => p.nttCustomer === "Net New Name").length,
      unknown: prospects.filter(p => p.nttCustomer === "Unknown").length,
    },
    amsSummary: {
      totalAMS: ams.length,
      matched: amsMatched.length,
      unique: amsUnique.length,
      totalContractValue: amsTotalContractValue,
      movedToCloud: amsMovedToCloud,
      notMovedToCloud: amsNotMovedToCloud,
      byCountry: Array.from(amsByCountry.entries()).map(([country, stats]) => ({
        country,
        ...stats,
      })),
      bySegment: {
        enterprise: ams.filter(a => a.customerSegment === "Enterprise").length,
        corporate: ams.filter(a => a.customerSegment === "Corporate").length,
        other: ams.filter(a => !["Enterprise", "Corporate"].includes(a.customerSegment)).length,
      },
    },
  };
}
