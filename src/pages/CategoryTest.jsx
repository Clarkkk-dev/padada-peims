
import { useEffect, useState } from "react";
import {
  getCategories,
  getActiveCategories,
} from "../services/categoryService";

export default function CategoryTest() {
  const [categories, setCategories] = useState([]);
  const [activeCategories, setActiveCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function testCategoryService() {
      try {
        const all = await getCategories();
        const active = await getActiveCategories();

        setCategories(all);
        setActiveCategories(active);
      } catch (err) {
        setError(err.message || "Failed to retrieve categories.");
      } finally {
        setLoading(false);
      }
    }

    testCategoryService();
  }, []);

  if (loading) {
    return <p className="p-8">Testing category service...</p>;
  }

  if (error) {
    return (
      <div className="p-8 text-red-600">
        <h2 className="font-bold">Category Service Test Failed</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-8">
      <h1 className="text-2xl font-bold">Category Service Test</h1>

      <section>
        <h2 className="font-semibold">
          All Categories ({categories.length})
        </h2>
        <pre className="mt-2 overflow-auto bg-slate-100 p-4 text-sm">
          {JSON.stringify(categories, null, 2)}
        </pre>
      </section>

      <section>
        <h2 className="font-semibold">
          Active Categories ({activeCategories.length})
        </h2>
        <pre className="mt-2 overflow-auto bg-slate-100 p-4 text-sm">
          {JSON.stringify(activeCategories, null, 2)}
        </pre>
      </section>
    </div>
  );
}
