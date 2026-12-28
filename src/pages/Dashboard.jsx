
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getPropertyRecords } from "../services/inventoryService";

import {
  Building2,
  CheckCircle2,
  AlertTriangle,
  ChartNoAxesColumn,
  PlusCircle,
  List,
  FileBarChart,
  Loader2,
  AlertCircle,
} from "lucide-react";

// Convert values to numbers safely
const toNumber = (value) => Number(value) || 0;

// Get the number of serviceable units in a record
function getServiceable(record) {
  const serviceable = toNumber(record.physical_count_serviceable);
  const unserviceable = toNumber(record.physical_count_unserviceable);

  if (serviceable + unserviceable > 0) {
    return serviceable;
  }

  return record.condition === "Serviceable"
    ? toNumber(record.physical_count)
    : 0;
}

// Get the number of unserviceable units in a record
function getUnserviceable(record) {
  const serviceable = toNumber(record.physical_count_serviceable);
  const unserviceable = toNumber(record.physical_count_unserviceable);

  if (serviceable + unserviceable > 0) {
    return unserviceable;
  }

  return record.condition === "Unserviceable"
    ? toNumber(record.physical_count)
    : 0;
}

// Reusable dashboard summary card
function SummaryCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="flex min-h-[105px] items-center gap-4 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${color}`}
      >
        <Icon size={29} strokeWidth={2.5} />
      </div>

      <div className="min-w-0">
        <p className="text-2xl font-extrabold leading-tight text-slate-900">
          {value.toLocaleString()}
        </p>
        <p className="mt-1 text-sm font-semibold text-slate-800">
          {title}
        </p>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
    </div>
  );
}

// Property distribution bar chart
function CategoryChart({ data }) {
  const chartData = data.slice(0, 5);
  const maxValue = Math.max(...chartData.map((item) => item.value), 1);

  const chartHeight = 175;
  const chartTop = 15;
  const chartBottom = 195;
  const chartWidth = 500;
  const barWidth = chartData.length > 0
    ? Math.min(65, 300 / chartData.length)
    : 50;

  return (
    <div className="h-[275px] w-full">
      {chartData.length === 0 ? (
        <div className="flex h-full items-center justify-center text-sm text-slate-400">
          No category data available.
        </div>
      ) : (
        <svg
          viewBox="0 0 500 255"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {[0, 1, 2, 3, 4].map((step) => {
            const value = Math.round((maxValue / 4) * (4 - step));
            const y = chartTop + step * (chartHeight / 4);

            return (
              <g key={step}>
                <line
                  x1="48"
                  y1={y}
                  x2="485"
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                />
                <text
                  x="38"
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#475569"
                >
                  {value}
                </text>
              </g>
            );
          })}

          <line
            x1="48"
            y1={chartBottom}
            x2="485"
            y2={chartBottom}
            stroke="#94a3b8"
          />

          {chartData.map((item, index) => {
            const slotWidth = 437 / chartData.length;
            const x = 48 + index * slotWidth + (slotWidth - barWidth) / 2;
            const barHeight = (item.value / maxValue) * chartHeight;
            const y = chartBottom - barHeight;

            const colors = [
              "#1765d8",
              "#facc15",
              "#082c63",
              "#94afd3",
              "#7c3aed",
            ];

            return (
              <g key={item.name}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx="4"
                  fill={colors[index % colors.length]}
                />

                <text
                  x={x + barWidth / 2}
                  y={Math.max(y - 8, 12)}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {item.value.toLocaleString()}
                </text>

                <text
                  x={x + barWidth / 2}
                  y="214"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#334155"
                >
                  {item.name.length > 17
                    ? `${item.name.slice(0, 15)}...`
                    : item.name}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

// Office comparison bar chart
function OfficeComparisonChart({ data }) {
  const maxValue = Math.max(
    ...data.flatMap((item) => [item.total, item.serviceable]),
    1
  );

  const chartBottom = 195;
  const chartHeight = 150;

  return (
    <div className="h-[275px] w-full">
      {data.length === 0 ? (
        <div className="flex h-full items-center justify-center text-sm text-slate-400">
          No office data available.
        </div>
      ) : (
        <>
          <div className="mb-2 flex items-center justify-center gap-5 text-xs font-medium text-slate-700">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-blue-600" />
              Total Units
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-yellow-400" />
              Serviceable
            </span>
          </div>

          <svg
            viewBox="0 0 500 235"
            className="h-[235px] w-full"
            preserveAspectRatio="xMidYMid meet"
          >
            {[0, 1, 2, 3].map((step) => {
              const value = Math.round((maxValue / 3) * (3 - step));
              const y = 20 + step * 50;

              return (
                <g key={step}>
                  <line
                    x1="48"
                    y1={y}
                    x2="485"
                    y2={y}
                    stroke="#e2e8f0"
                  />
                  <text
                    x="38"
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#475569"
                  >
                    {value}
                  </text>
                </g>
              );
            })}

            <line
              x1="48"
              y1={chartBottom}
              x2="485"
              y2={chartBottom}
              stroke="#94a3b8"
            />

            {data.map((item, index) => {
              const slotWidth = 437 / data.length;
              const center = 48 + index * slotWidth + slotWidth / 2;

              const totalHeight = (item.total / maxValue) * chartHeight;
              const serviceableHeight =
                (item.serviceable / maxValue) * chartHeight;

              return (
                <g key={item.name}>
                  <rect
                    x={center - 43}
                    y={chartBottom - totalHeight}
                    width="38"
                    height={totalHeight}
                    rx="3"
                    fill="#1765d8"
                  />

                  <rect
                    x={center + 5}
                    y={chartBottom - serviceableHeight}
                    width="38"
                    height={serviceableHeight}
                    rx="3"
                    fill="#facc15"
                  />

                  <text
                    x={center - 24}
                    y={Math.max(chartBottom - totalHeight - 7, 12)}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#0f172a"
                  >
                    {item.total.toLocaleString()}
                  </text>

                  <text
                    x={center + 24}
                    y={Math.max(chartBottom - serviceableHeight - 7, 12)}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#0f172a"
                  >
                    {item.serviceable.toLocaleString()}
                  </text>

                  <text
                    x={center}
                    y="218"
                    textAnchor="middle"
                    fontSize="11"
                    fill="#334155"
                  >
                    {item.name.length > 17
                      ? `${item.name.slice(0, 15)}...`
                      : item.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </>
      )}
    </div>
  );
}

// Serviceable vs. unserviceable doughnut chart
function ConditionChart({ serviceable, unserviceable }) {
  const total = serviceable + unserviceable;
  const percentage = total > 0
    ? ((serviceable / total) * 100).toFixed(1)
    : "0.0";

  const serviceablePercentage = total > 0
    ? (serviceable / total) * 100
    : 0;

  return (
    <div className="flex h-[275px] items-center justify-center gap-5">
      <div
        className="relative flex h-44 w-44 shrink-0 items-center justify-center rounded-full"
        style={{
          background: `conic-gradient(#1765d8 0% ${serviceablePercentage}%, #ef4444 ${serviceablePercentage}% 100%)`,
        }}
      >
        <div className="flex h-[118px] w-[118px] flex-col items-center justify-center rounded-full bg-white">
          <span className="text-2xl font-extrabold text-slate-900">
            {percentage}%
          </span>
          <span className="text-xs font-semibold text-slate-700">
            Serviceable
          </span>
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <span className="mt-1 h-3 w-3 rounded-full bg-blue-600" />
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Serviceable
            </p>
            <p className="text-sm text-slate-600">
              ({serviceable.toLocaleString()})
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="mt-1 h-3 w-3 rounded-full bg-red-500" />
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Unserviceable
            </p>
            <p className="text-sm text-slate-600">
              ({unserviceable.toLocaleString()})
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOffice, setSelectedOffice] = useState("all");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const data = await getPropertyRecords();
        setRecords(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError("Unable to load dashboard information.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  // Get available offices from the retrieved records
  const offices = useMemo(() => {
    const officeMap = new Map();

    records.forEach((record) => {
      const office = record.offices;

      if (office?.id) {
        officeMap.set(office.id, {
          id: office.id,
          name: office.office_name,
        });
      }
    });

    return Array.from(officeMap.values());
  }, [records]);

  // Apply office filter
  const filteredRecords = useMemo(() => {
    if (selectedOffice === "all") return records;

    return records.filter(
      (record) => String(record.office_id) === String(selectedOffice)
    );
  }, [records, selectedOffice]);

  // Calculate dashboard summary values
  const summary = useMemo(() => {
    const totalPropertyRecords = filteredRecords.length;

    const serviceable = filteredRecords.reduce(
      (sum, record) => sum + getServiceable(record),
      0
    );

    const unserviceable = filteredRecords.reduce(
      (sum, record) => sum + getUnserviceable(record),
      0
    );

    const varianceRecords = filteredRecords.filter((record) => {
      return (
        toNumber(record.physical_count) !==
        toNumber(record.balance_pec)
      );
    }).length;

    return {
      totalPropertyRecords,
      serviceable,
      unserviceable,
      varianceRecords,
    };
  }, [filteredRecords]);

  // Group property units by category
  const categoryData = useMemo(() => {
    const categoryMap = new Map();

    filteredRecords.forEach((record) => {
      const categoryName =
        record.categories?.category_name || "Uncategorized";

      const currentValue = categoryMap.get(categoryName) || 0;

      categoryMap.set(
        categoryName,
        currentValue + toNumber(record.physical_count)
      );
    });

    return Array.from(categoryMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredRecords]);

  // Group inventory by office
  const officeData = useMemo(() => {
    return offices.map((office) => {
      const officeRecords = filteredRecords.filter(
        (record) => String(record.office_id) === String(office.id)
      );

      const total = officeRecords.reduce(
        (sum, record) => sum + toNumber(record.physical_count),
        0
      );

      const serviceable = officeRecords.reduce(
        (sum, record) => sum + getServiceable(record),
        0
      );

      return {
        name: office.name,
        total,
        serviceable,
      };
    });
  }, [offices, filteredRecords]);

  return (
    <div className="space-y-5">

      {/* DASHBOARD TITLE AND OFFICE FILTER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="border-l-[6px] border-yellow-400 pl-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#042352]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Overview of property and equipment inventory.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 shadow-sm">
          <Building2 size={17} className="text-[#042352]" />

          <select
            value={selectedOffice}
            onChange={(e) => setSelectedOffice(e.target.value)}
            className="cursor-pointer bg-transparent text-sm font-semibold text-slate-700 outline-none"
          >
            <option value="all">All Offices</option>

            {offices.map((office) => (
              <option key={office.id} value={office.id}>
                {office.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* LOADING STATE */}
      {loading ? (
        <div className="flex min-h-[350px] items-center justify-center gap-3 text-sm font-medium text-slate-500">
          <Loader2 size={22} className="animate-spin" />
          Loading dashboard information...
        </div>
      ) : (
        <>
          {/* SUMMARY CARDS */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Total Property Records"
              value={summary.totalPropertyRecords}
              icon={Building2}
              color="bg-blue-600 text-white"
              description="Encoded property records"
            />

            <SummaryCard
              title="Serviceable Units"
              value={summary.serviceable}
              icon={CheckCircle2}
              color="bg-green-600 text-white"
              description="Available for use"
            />

            <SummaryCard
              title="Unserviceable Units"
              value={summary.unserviceable}
              icon={AlertTriangle}
              color="bg-red-500 text-white"
              description="For repair or disposal"
            />

            <SummaryCard
              title="Records With Variance"
              value={summary.varianceRecords}
              icon={ChartNoAxesColumn}
              color="bg-violet-600 text-white"
              description="Physical count differs from PEC"
            />
          </div>

          {/* CHARTS */}
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">

            {/* CATEGORY DISTRIBUTION */}
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-3">
                <span className="h-6 w-1 rounded-full bg-yellow-400" />
                <h2 className="text-base font-extrabold text-slate-900">
                  Property Distribution by Category
                </h2>
              </div>

              <CategoryChart data={categoryData} />
            </section>

            {/* OFFICE COMPARISON */}
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-3">
                <span className="h-6 w-1 rounded-full bg-yellow-400" />
                <h2 className="text-base font-extrabold text-slate-900">
                  Inventory Comparison Between Offices
                </h2>
              </div>

              <OfficeComparisonChart data={officeData} />
            </section>

            {/* CONDITION DOUGHNUT */}
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-3">
                <span className="h-6 w-1 rounded-full bg-yellow-400" />
                <h2 className="text-base font-extrabold text-slate-900">
                  Serviceable vs. Unserviceable
                </h2>
              </div>

              <ConditionChart
                serviceable={summary.serviceable}
                unserviceable={summary.unserviceable}
              />
            </section>
          </div>

          {/* QUICK ACTIONS */}
          <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-6 w-1 rounded-full bg-yellow-400" />
              <h2 className="text-base font-extrabold text-slate-900">
                Quick Actions
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <button
                type="button"
                onClick={() => navigate("/inventory")}
                className="flex items-center justify-center gap-2 rounded-md border border-yellow-400 bg-yellow-400 px-4 py-3 text-sm font-bold text-[#042352] transition-colors hover:bg-yellow-500"
              >
                <PlusCircle size={19} />
                Add Property
              </button>

              <button
                type="button"
                onClick={() => navigate("/inventory")}
                className="flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-[#042352] transition-colors hover:bg-slate-100"
              >
                <List size={19} />
                View Inventory
              </button>

              <button
                type="button"
                onClick={() => navigate("/reports")}
                className="flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-[#042352] transition-colors hover:bg-slate-100"
              >
                <FileBarChart size={19} />
                Generate Report
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
