
import { useEffect, useState } from "react";
import {
  getOffices,
  getActiveOffices,
} from "../services/officeService";

export default function OfficeTest() {
  const [offices, setOffices] = useState([]);
  const [activeOffices, setActiveOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function testOfficeService() {
      try {
        const all = await getOffices();
        const active = await getActiveOffices();

        setOffices(all);
        setActiveOffices(active);
      } catch (err) {
        setError(err.message || "Failed to retrieve offices.");
      } finally {
        setLoading(false);
      }
    }

    testOfficeService();
  }, []);

  if (loading) {
    return <p className="p-8">Testing office service...</p>;
  }

  if (error) {
    return (
      <div className="p-8 text-red-600">
        <h2 className="font-bold">Office Service Test Failed</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-8">
      <h1 className="text-2xl font-bold">Office Service Test</h1>

      <section>
        <h2 className="font-semibold">
          All Offices ({offices.length})
        </h2>

        <pre className="mt-2 overflow-auto bg-slate-100 p-4 text-sm">
          {JSON.stringify(offices, null, 2)}
        </pre>
      </section>

      <section>
        <h2 className="font-semibold">
          Active Offices ({activeOffices.length})
        </h2>

        <pre className="mt-2 overflow-auto bg-slate-100 p-4 text-sm">
          {JSON.stringify(activeOffices, null, 2)}
        </pre>
      </section>
    </div>
  );
}
