import { useEffect, useMemo, useState } from "react";

import {
  getPropertyRecords,
  calculateVariance,
} from "../services/inventoryService";

import { getActiveOffices } from "../services/officeService";
import { getSignatories } from "../services/signatoryService";

import {
  FileBarChart,
  Printer,
  RefreshCw,
  Building2,
  CalendarDays,
  Package,
  AlertTriangle,
  CheckCircle2,
  X,
} from "lucide-react";

// FORMAT CURRENCY
function formatCurrency(value) {
  return Number(value || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// FORMAT NUMBERS
function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-PH");
}

// FORMAT REPORT MONTH
function formatReportMonth(value) {
  if (!value) return "";

  const [year, month] = value.split("-");

  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
    "en-PH",
    {
      month: "long",
      year: "numeric",
    },
  );
}

// CALCULATE REPORT TOTALS
function getOfficeTotals(records) {
  return records.reduce(
    (totals, item) => {
      const variance = calculateVariance(item);

      totals.totalItems += 1;
      totals.balancePEC += Number(item.balance_pec || 0);
      totals.physicalCount += variance.physicalCount;
      totals.shortage += variance.shortage;
      totals.overage += variance.overage;
      totals.shortageValue += variance.shortageValue;
      totals.overageValue += variance.overageValue;

      return totals;
    },
    {
      totalItems: 0,
      balancePEC: 0,
      physicalCount: 0,
      shortage: 0,
      overage: 0,
      shortageValue: 0,
      overageValue: 0,
    },
  );
}

// GET ITEM CONDITION AND REMARKS
function getItemRemarks(item, variance) {
  const remarks = [];

  if (variance.serviceable > 0) {
    remarks.push(
      variance.unserviceable > 0
        ? `Serviceable: ${formatNumber(variance.serviceable)}`
        : "Serviceable",
    );
  }

  if (variance.unserviceable > 0) {
    remarks.push(
      variance.serviceable > 0
        ? `Unserviceable: ${formatNumber(variance.unserviceable)}`
        : "Unserviceable",
    );
  }

  if (item.remarks?.trim()) {
    remarks.push(item.remarks.trim());
  }

  return remarks.length > 0 ? remarks.join("; ") : "-";
}

// GET SIGNATORIES FOR THE REPORT
function getReportSignatories(signatories) {
  const approvedBy = signatories.find((person) =>
    person.position?.toLowerCase().includes("punong barangay"),
  );

  // All other active signatories are displayed under Prepared by.
  const preparedBy = signatories.filter(
    (person) => !person.position?.toLowerCase().includes("punong barangay"),
  );

  return {
    preparedBy,
    approvedBy: approvedBy || null,
  };
}

export default function Reports() {
  const [records, setRecords] = useState([]);
  const [offices, setOffices] = useState([]);
  const [signatories, setSignatories] = useState([]);

  const [selectedOffice, setSelectedOffice] = useState("all");

  const [reportMonth, setReportMonth] = useState(() => {
    const now = new Date();

    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0",
    )}`;
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD REPORT DATA
  async function loadReportData() {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const [propertyData, officeData, signatoryData] = await Promise.all([
        getPropertyRecords(),
        getActiveOffices(),
        getSignatories(),
      ]);

      setRecords(propertyData || []);
      setOffices(officeData || []);

      setSignatories((signatoryData || []).filter((item) => item.is_active));

      setSuccess("Report data loaded successfully.");
    } catch (err) {
      console.error("Error loading report data:", err);
      setError(err.message || "Unable to load report data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReportData();
  }, []);

  // FILTER RECORDS BY OFFICE
  const filteredRecords = useMemo(() => {
    if (selectedOffice === "all") {
      return records;
    }

    return records.filter((item) => item.office_id === selectedOffice);
  }, [records, selectedOffice]);

  // GROUP RECORDS BY OFFICE
  const officeReports = useMemo(() => {
    const selectedOffices =
      selectedOffice === "all"
        ? offices
        : offices.filter((office) => office.id === selectedOffice);

    return selectedOffices.map((office) => {
      const officeRecords = filteredRecords.filter(
        (item) => item.office_id === office.id,
      );

      const officeSignatories = signatories.filter(
        (item) => item.office_id === office.id,
      );

      return {
        office,
        records: officeRecords,
        signatories: officeSignatories,
        totals: getOfficeTotals(officeRecords),
        reportSignatories: getReportSignatories(officeSignatories),
      };
    });
  }, [offices, filteredRecords, selectedOffice, signatories]);

  // OVERALL TOTALS
  const overallTotals = useMemo(
    () => getOfficeTotals(filteredRecords),
    [filteredRecords],
  );

  // PRINT REPORT
  function handlePrint() {
    setError("");
    setSuccess("");

    if (!reportMonth) {
      setError("Please select a reporting period.");
      return;
    }

    if (filteredRecords.length === 0) {
      setError("There are no inventory records available to print.");
      return;
    }

    window.print();
  }

  // SELECTED OFFICE NAME
  const selectedOfficeName =
    selectedOffice === "all"
      ? "All Offices"
      : offices.find((office) => office.id === selectedOffice)?.office_name ||
        "Selected Office";

  return (
    <div className="space-y-5">
      {/* PRINT STYLES */}
      <style>
        {`
    .official-report {
      border: 1px solid #000;
      background: #fff;
      color: #000;
      padding: 18px;
      font-size: 12px;
    }

    /* OFFICIAL REPORT HEADING */
    .official-title,
    .official-subtitle {
      font-size: 12px;
      font-weight: 600;
    }

    .official-title {
      font-weight: 800;
    }

    /* OFFICIAL REPORT HEADER INFORMATION */
    .official-header-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr) 300px;
      align-items: center;
      column-gap: 18px;
      margin-top: 18px;
      color: #000;
      font-size: 12px;
    }

    .barangay-details {
      display: flex;
      flex-direction: column;
      gap: 13px;
      min-width: 0;
    }

    .barangay-detail-row {
      display: flex;
      align-items: flex-end;
      gap: 10px;
      min-height: 22px;
      font-size: 12px;
    }

    .barangay-detail-label {
      flex-shrink: 0;
      min-width: 62px;
      font-size: 12px;
    }

    .barangay-detail-value {
      display: inline-block;
      min-width: 120px;
      max-width: 100%;
      border-bottom: 1px solid #000;
      padding: 0 4px 3px;
      font-weight: 600;
      font-size: 12px;
    }

    .barangay-location-details {
      display: flex;
      flex-direction: column;
      gap: 13px;
      min-width: 0;
    }

    .location-detail-row {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 5px;
      min-height: 22px;
      font-size: 12px;
    }

    .location-detail-value {
      font-weight: 600;
      font-size: 12px;
    }

    /* BARANGAY SEAL */
    .seal-container {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 300px;
      height: 300px;
      min-width: 300px;
      overflow: visible;
    }

    .seal-image {
      display: block;
      width: 300px !important;
      height: 300px !important;
      max-width: none !important;
      object-fit: contain;
      flex-shrink: 0;
    }

    /* INVENTORY TABLE */
    .report-table {
      width: 100%;
      table-layout: fixed;
      border-collapse: collapse;
      color: #000;
      font-size: 12px;
    }

    .report-table th,
    .report-table td {
      border: 1px solid #000 !important;
      padding: 5px 4px;
      vertical-align: middle;
      overflow-wrap: anywhere;
      font-size: 12px;
    }

    .report-table th {
      font-weight: bold;
      text-align: center;
    }

    .report-table thead {
      display: table-header-group;
    }

    .report-table tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .report-table tfoot td {
      font-weight: bold;
      border: 1px solid #000 !important;
    }

    .section-heading td {
      font-weight: bold;
      text-align: left;
      background: #e5e7eb;
      font-size: 12px;
    }

    .total-row td {
      font-weight: bold;
    }

    /* ACCOUNTABILITY STATEMENT */
    .accountability-statement {
      margin-top: 14px;
      padding: 8px 4px;
      color: #000;
      font-size: 12px;
    }

    .accountability-name {
      font-weight: bold;
      text-decoration: underline;
      text-underline-offset: 2px;
      font-size: 12px;
    }

    /* SIGNATURE AREA */
    .signature-area {
      border: 1px solid #000;
      margin-top: 20px;
      padding: 16px;
      font-size: 12px;
      color: #000;
    }

    .signature-area p {
      font-size: 12px;
    }

    /* SIGNATORY LAYOUT */
    .prepared-signatories {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-around;
      gap: 28px 16px;
      width: 100%;
    }

    .prepared-signatory-item {
      flex: 0 1 calc(50% - 16px);
      min-width: 0;
      display: flex;
      justify-content: center;
      text-align: center;
    }

    .signature-person {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: max-content;
      max-width: 100%;
      text-align: center;
    }

    .signature-name {
      width: 100%;
      margin: 0;
      font-size: 12px;
      font-weight: bold;
      text-decoration: underline;
      text-underline-offset: 3px;
      overflow-wrap: anywhere;
    }

    .signature-position {
      width: 100%;
      max-width: 100%;
      margin: 2px 0 0;
      font-size: 12px;
      line-height: 1.35;
      text-align: center;
      white-space: normal;
      overflow-wrap: anywhere;
      word-break: normal;
    }

    .approved-signatory {
      display: flex;
      justify-content: center;
      width: 100%;
    }

    /* PRINT LAYOUT */
    

@media print {
  @page {
    size: A4 portrait;
    margin: 8mm;
  }

  /* RESET THE PRINT PAGE */
  html,
  body {
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  /* HIDE THE ENTIRE APPLICATION */
  body * {
    visibility: hidden !important;
  }

  /* SHOW ONLY THE OFFICIAL REPORT */
  .print-report,
  .print-report * {
    visibility: visible !important;
  }

  /* HIDE REPORT CONTROLS AND BUTTONS */
  .no-print {
    display: none !important;
  }

  /* POSITION THE REPORT AT THE TOP OF THE PAGE */
  .print-report {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    box-shadow: none !important;
    overflow: visible !important;
    background: #ffffff !important;
  }

  .print-report-inner {
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
  }

  /* OFFICIAL REPORT */
  .official-report {
    width: 100% !important;
    margin: 0 !important;
    padding: 10px !important;
    border: 1px solid #000000 !important;
    background: #ffffff !important;
    color: #000000 !important;
    font-size: 10px !important;
    box-shadow: none !important;
  }

  .report-section {
    page-break-after: always !important;
    break-after: page !important;
  }

  .report-section:last-child {
    page-break-after: auto !important;
    break-after: auto !important;
  }

  /* REPORT HEADER */
  .official-header-grid {
    display: grid !important;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) 150px !important;
    align-items: center !important;
    gap: 8px !important;
    width: 100% !important;
  }

  .seal-container {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 150px !important;
    height: 150px !important;
    min-width: 150px !important;
    overflow: visible !important;
  }

  .seal-image {
    display: block !important;
    width: 150px !important;
    height: 150px !important;
    max-width: none !important;
    object-fit: contain !important;
    flex-shrink: 0 !important;
  }

  /* REPORT TABLE */
  .report-table {
    width: 100% !important;
    border-collapse: collapse !important;
    table-layout: auto !important;
    color: #000000 !important;
    font-size: 7px !important;
  }

  .report-table th,
  .report-table td {
    border: 1px solid #000000 !important;
    padding: 3px 2px !important;
    color: #000000 !important;
    vertical-align: middle !important;
  }

  /* KEEP TABLE HEADERS ON A SINGLE LINE */
  .report-table th {
    font-size: 7px !important;
    font-weight: 700 !important;
    text-align: center !important;
    white-space: nowrap !important;
    word-break: keep-all !important;
    overflow-wrap: normal !important;
    hyphens: none !important;
  }

  /* ALLOW TABLE DATA TO WRAP WHEN NECESSARY */
  .report-table td {
    overflow-wrap: break-word !important;
    word-break: normal !important;
  }

  /* CENTER NUMERICAL COLUMNS */
  .report-table th:nth-child(n+4),
  .report-table td:nth-child(n+4) {
    text-align: center !important;
  }

  /* SIGNATORIES */
  .signature-area {
    color: #000000 !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  .prepared-signatories {
    display: flex !important;
    flex-wrap: wrap !important;
    align-items: flex-start !important;
    gap: 24px !important;
  }

  .prepared-signatory-item {
    flex: 0 1 auto !important;
    min-width: 120px !important;
    max-width: 200px !important;
  }

  .signature-person {
    width: 100% !important;
    max-width: 200px !important;
  }

  .signature-name,
  .signature-position {
    width: 100% !important;
    overflow-wrap: anywhere !important;
    word-break: normal !important;
    color: #000000 !important;
  }

  .approved-signatory {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  /* KEEP REPORT ELEMENTS VISIBLE */
  .official-report * {
    visibility: visible !important;
  }

  /* REMOVE SCREEN-ONLY EFFECTS */
  .official-report,
  .official-report * {
    text-shadow: none !important;
    box-shadow: none !important;
  }
}



    /* MOBILE LAYOUT */
    @media screen and (max-width: 640px) {
      .official-header-grid {
        grid-template-columns: minmax(0, 1fr) 65px;
        row-gap: 16px;
      }

      .barangay-details {
        grid-column: 1;
      }

      .barangay-location-details {
        grid-column: 1;
      }

      .seal-container {
        grid-column: 2;
        grid-row: 1 / span 2;
        width: 65px;
        height: 65px;
        min-width: 65px;
      }

      .seal-image {
        width: 65px !important;
        height: 65px !important;
      }

      .barangay-detail-value {
        min-width: 100px;
      }

      .prepared-signatory-item {
        flex-basis: 100%;
      }
    }
  `}
      </style>

      {/* PAGE HEADER */}
      <div className="no-print flex flex-col justify-between gap-4 border-l-4 border-yellow-400 pl-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#042352]">
            Report Generation
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Generate and print the official Inventory of Property and Equipment
            report.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          disabled={loading || filteredRecords.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-yellow-400 px-5 py-3 text-sm font-bold text-[#042352] shadow-sm transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Printer size={18} strokeWidth={2.5} />
          Print / Save PDF
        </button>
      </div>

      {/* NOTIFICATIONS */}
      <div className="no-print">
        {error && (
          <div className="mb-3 flex items-start justify-between border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>

            <button type="button" onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-start justify-between border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <span>{success}</span>

            <button type="button" onClick={() => setSuccess("")}>
              <X size={16} />
            </button>
          </div>
        )}
      </div>

      {/* REPORT CONFIGURATION */}
      <div className="no-print overflow-hidden border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold text-[#042352]">Report Configuration</h2>

          <p className="mt-1 text-xs text-slate-500">
            Select the reporting period and office for the inventory report.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Reporting Period
            </label>

            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="month"
                value={reportMonth}
                onChange={(event) => setReportMonth(event.target.value)}
                className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-800 outline-none transition focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Select Office
            </label>

            <div className="relative">
              <Building2
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={selectedOffice}
                onChange={(event) => setSelectedOffice(event.target.value)}
                className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-800 outline-none transition focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
              >
                <option value="all">All Offices</option>

                {offices.map((office) => (
                  <option key={office.id} value={office.id}>
                    {office.office_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Report data is retrieved directly from the current inventory
            records.
          </p>

          <button
            type="button"
            onClick={loadReportData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Data
          </button>
        </div>
      </div>

      {/* REPORT PREVIEW */}
      <div className="print-report overflow-hidden border border-slate-200 bg-white shadow-sm">
        {/* PREVIEW HEADER */}
        <div className="no-print flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-[#042352]">
              Official Report Preview
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {selectedOfficeName} | As of {formatReportMonth(reportMonth)}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-green-700">
            <CheckCircle2 size={16} />
            Live Inventory Data
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="no-print flex min-h-[250px] items-center justify-center">
            <div className="text-center">
              <RefreshCw
                size={24}
                className="mx-auto animate-spin text-blue-800"
              />

              <p className="mt-3 text-sm text-slate-500">Preparing report...</p>
            </div>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="no-print px-6 py-16 text-center">
            <FileBarChart size={38} className="mx-auto mb-3 text-slate-300" />

            <p className="font-semibold text-slate-700">
              No inventory records found.
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Add property records or select another office.
            </p>
          </div>
        ) : (
          /* OFFICIAL REPORT DOCUMENT */
          <div className="print-report-inner space-y-8 p-5 print:space-y-0 print:p-0">
            {officeReports
              .filter((report) => report.records.length > 0)
              .map((report) => {
                const signatures = report.reportSignatories;

                return (
                  <section
                    key={report.office.id}
                    className="report-section official-report"
                  >
                    {/* DOCUMENT HEADING */}
                    <div className="mb-4">
                      <div className="text-center">
                        <h1 className="official-title text-base text-black">
                          Report on Inventory of Property and Equipment
                        </h1>

                        <p className="official-subtitle mt-1 text-black">
                          As of {formatReportMonth(reportMonth)}
                        </p>
                      </div>

                      {/* BARANGAY INFORMATION + LOGO */}
                      <div className="official-header-grid">
                        <div className="barangay-details">
                          <div className="barangay-detail-row">
                            <span className="barangay-detail-label">
                              Barangay:
                            </span>

                            <span className="barangay-detail-value">
                              Lower Katipunan
                            </span>
                          </div>

                          <div className="barangay-detail-row">
                            <span className="barangay-detail-label">
                              Tel. No:
                            </span>

                            <span className="barangay-detail-value">
                              &nbsp;
                            </span>
                          </div>
                        </div>

                        <div className="barangay-location-details">
                          <div className="location-detail-row">
                            <span>City/Municipality:</span>

                            <span className="location-detail-value">
                              Padada
                            </span>
                          </div>

                          <div className="location-detail-row">
                            <span>Province:</span>

                            <span className="location-detail-value">
                              Davao del Sur
                            </span>
                          </div>
                        </div>

                        <div className="seal-container">
                          <img
                            src="/LOWER-KATIPUNAN-LOGO.webp"
                            alt="Barangay Lower Katipunan Seal"
                            className="seal-image"
                          />
                        </div>
                      </div>

                      {/* ACCOUNTABILITY STATEMENT */}
                      <div className="accountability-statement">
                        For which{" "}
                        <span className="accountability-name">
                          {signatures.approvedBy?.signatory_name ||
                            "________________________"}
                        </span>
                        {", "}
                        {signatures.approvedBy?.position ||
                          "Punong Barangay"}{" "}
                        is accountable.
                      </div>
                    </div>

                    {/* INVENTORY TABLE */}
                    <div className="overflow-x-auto">
                      <table className="report-table w-full border-collapse text-black">
                        <colgroup>
                          <col style={{ width: "4%" }} />
                          <col style={{ width: "20%" }} />
                          <col style={{ width: "10%" }} />
                          <col style={{ width: "7%" }} />
                          <col style={{ width: "8%" }} />
                          <col style={{ width: "8%" }} />
                          <col style={{ width: "8%" }} />
                          <col style={{ width: "6%" }} />
                          <col style={{ width: "7%" }} />
                          <col style={{ width: "6%" }} />
                          <col style={{ width: "7%" }} />
                          <col style={{ width: "9%" }} />
                        </colgroup>

                        <thead>
                          <tr>
                            <th rowSpan={2}>Article</th>
                            <th rowSpan={2}>Description</th>
                            <th rowSpan={2}>Property ICS Number</th>
                            <th rowSpan={2}>Unit of Measure</th>
                            <th rowSpan={2}>Unit Value</th>
                            <th rowSpan={2}>Balance PEC (Quantity)</th>
                            <th rowSpan={2}>On Hand per Count (Quantity)</th>
                            <th colSpan={2}>Shortage</th>
                            <th colSpan={2}>Overage</th>
                            <th rowSpan={2}>Remarks</th>
                          </tr>

                          <tr>
                            <th>Quantity</th>
                            <th>Value</th>
                            <th>Quantity</th>
                            <th>Value</th>
                          </tr>
                        </thead>

                        <tbody>
                          <tr className="section-heading">
                            <td colSpan={12}>
                              Part A - Property and equipment covered by PAR
                            </td>
                          </tr>

                          <tr className="section-heading">
                            <td colSpan={12}>
                              Part B - Property and equipment covered by ICS
                            </td>
                          </tr>

                          {report.records.map((item, index) => {
                            const variance = calculateVariance(item);

                            return (
                              <tr key={item.id}>
                                <td className="text-center">{index + 1}</td>

                                <td>{item.property_name}</td>

                                <td className="text-center">-</td>

                                <td className="text-center">
                                  {item.unit_of_measure || "-"}
                                </td>

                                <td className="text-right">
                                  {formatCurrency(item.unit_value)}
                                </td>

                                <td className="text-center">
                                  {formatNumber(item.balance_pec)}
                                </td>

                                <td className="text-center">
                                  {formatNumber(variance.physicalCount)}
                                </td>

                                <td className="text-center">
                                  {variance.shortage > 0
                                    ? formatNumber(variance.shortage)
                                    : "-"}
                                </td>

                                <td className="text-right">
                                  {variance.shortageValue > 0
                                    ? formatCurrency(variance.shortageValue)
                                    : "-"}
                                </td>

                                <td className="text-center">
                                  {variance.overage > 0
                                    ? formatNumber(variance.overage)
                                    : "-"}
                                </td>

                                <td className="text-right">
                                  {variance.overageValue > 0
                                    ? formatCurrency(variance.overageValue)
                                    : "-"}
                                </td>

                                <td>{getItemRemarks(item, variance)}</td>
                              </tr>
                            );
                          })}

                          {/* TOTAL ROW */}
                          <tr className="total-row">
                            <td colSpan={5} className="text-right">
                              TOTAL
                            </td>

                            <td className="text-center">
                              {formatNumber(report.totals.balancePEC)}
                            </td>

                            <td className="text-center">
                              {formatNumber(report.totals.physicalCount)}
                            </td>

                            <td className="text-center">
                              {formatNumber(report.totals.shortage)}
                            </td>

                            <td className="text-right">
                              {formatCurrency(report.totals.shortageValue)}
                            </td>

                            <td className="text-center">
                              {formatNumber(report.totals.overage)}
                            </td>

                            <td className="text-right">
                              {formatCurrency(report.totals.overageValue)}
                            </td>

                            <td></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* SIGNATURE AREA */}
                    <div className="signature-area grid grid-cols-2 gap-8 text-black">
                      {/* PREPARED BY */}
                      <div>
                        <p className="mb-7">Prepared by:</p>

                        {signatures.preparedBy.length > 0 ? (
                          <div className="prepared-signatories">
                            {signatures.preparedBy.map((person) => (
                              <div
                                key={person.id}
                                className="prepared-signatory-item"
                              >
                                <div className="signature-person">
                                  <p className="signature-name">
                                    {person.signatory_name}
                                  </p>

                                  <p className="signature-position">
                                    {person.position}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="h-8 border-b border-black" />
                        )}

                        {/* NOTED BY */}
                        <div className="mt-8">
                          <p className="mb-7">Noted By:</p>

                          <div className="h-8 border-b border-black" />
                        </div>
                      </div>

                      {/* APPROVED BY */}
                      <div>
                        <p className="mb-7">Approved by:</p>

                        {signatures.approvedBy ? (
                          <div className="approved-signatory mt-16">
                            <div className="signature-person">
                              <p className="signature-name">
                                {signatures.approvedBy.signatory_name}
                              </p>

                              <p className="signature-position">
                                {signatures.approvedBy.position}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-16 h-8 border-b border-black" />
                        )}
                      </div>
                    </div>
                  </section>
                );
              })}
          </div>
        )}
      </div>

      {/* REPORT INFORMATION */}
      <div className="no-print border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
        <div className="flex items-start gap-3">
          <FileBarChart size={20} className="mt-0.5 shrink-0" />

          <div>
            <p className="font-bold">Report Generation Information</p>

            <p className="mt-1 text-xs leading-relaxed text-blue-800">
              All existing inventory records are displayed under Part B -
              Property and equipment covered by ICS. Part A is retained as an
              empty section to match the report format. The Property ICS Number
              is left blank because it is not currently stored in the database.
              The selected month is a reporting label and does not retrieve
              historical snapshots.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
