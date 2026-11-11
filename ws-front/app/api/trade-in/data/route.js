import { NextResponse } from "next/server";
import Papa from "papaparse";
import { hasTradein, toCalculator } from "@/lib/tradein-source";

const SHEETS = {
  iPhone: "1333815945",
  MacBook: "494375506",
  iPad: "742796349",
  Watch: "1135226871"
};

const SPREADSHEET_ID = "11-cGUXXfbQd5LGKCWl_UjzJ7MB6gxu0cITLC8xansuE";

// the amounts saved in the admin («Сервис» → «Трейд-ин») win; until they are saved the calculator reads the Google Sheet below
async function fromAdmin() {
  try {
    const base = process.env.NEXT_PUBLIC_SERVER_URL;
    if (!base) return null;
    const res = await fetch(`${base}/settings/public/tradein`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    return hasTradein(data) ? toCalculator(data) : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const saved = await fromAdmin();
  if (saved) return NextResponse.json(saved);
  try {
    const categories = [];

    for (const [categoryName, gid] of Object.entries(SHEETS)) {
      const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${gid}`;
      const response = await fetch(url, { next: { revalidate: 60 } }); // cache for 60 seconds
      if (!response.ok) {
        throw new Error(`Failed to fetch ${categoryName}`);
      }
      const csvText = await response.text();

      const parsed = Papa.parse(csvText, { skipEmptyLines: true });
      const rows = parsed.data;

      if (rows.length < 3) continue;

      // Extract memory headers from the second row (index 1)
      const memoryHeaders = rows[1].map(m => m?.toString().trim());

      const models = [];

      // Parse models starting from third row (index 2)
      for (let i = 2; i < rows.length; i++) {
        const row = rows[i];
        const modelName = row[0]?.toString().trim();
        if (!modelName) continue; // Skip if no model name

        const prices = {};
        for (let j = 1; j < row.length; j++) {
          const memory = memoryHeaders[j];
          const priceStr = row[j]?.toString().replace(/\s/g, ""); // remove spaces
          if (memory && priceStr && !isNaN(priceStr)) {
            prices[memory] = parseInt(priceStr, 10);
          }
        }

        // Only add model if it has at least one valid price
        if (Object.keys(prices).length > 0) {
          models.push({
            id: modelName, // use name as id
            title: modelName,
            prices
          });
        }
      }

      let categoryTitle = categoryName;
      if (categoryName === "iPhone") categoryTitle = "Смартфоны";
      else if (categoryName === "MacBook") categoryTitle = "Ноутбуки";
      else if (categoryName === "iPad") categoryTitle = "Планшеты";
      else if (categoryName === "Watch") categoryTitle = "Часы";

      categories.push({
        id: categoryName.toLowerCase(),
        title: categoryTitle,
        brands: [
          {
            id: "apple",
            title: "Apple",
            models
          }
        ]
      });
    }

    return NextResponse.json(categories);
  } catch (error) {
    console.error("Error fetching trade-in data:", error);
    return NextResponse.json({ error: "Failed to load data" }, { status: 500 });
  }
}
