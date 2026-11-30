import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";
import { createClient } from "next-sanity";

// 1. Load .env.local file manually if not loaded
function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const value = trimmed.slice(eqIdx + 1).trim().replace(/^['"](.*)['"]$/, "$1");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvLocal();

// 2. Validate environment configuration
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01";
const writeToken = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !writeToken) {
  console.error("=================================================================");
  console.error("ERROR: Missing required Sanity environment variables.");
  console.error("Please add the following to your .env.local file:");
  if (!projectId) console.error("  NEXT_PUBLIC_SANITY_PROJECT_ID=<your-project-id>");
  if (!writeToken) console.error("  SANITY_API_WRITE_TOKEN=<your-editor-or-admin-write-token>");
  console.error("=================================================================");
  process.exit(1);
}

// 3. Initialize Sanity write client
const sanityWriteClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: writeToken,
});

// 4. Project's existing MySQL connection configuration (matches src/app/lib/db.js)
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "rayan8422",
  database: process.env.DB_NAME || "velvra_db",
};

interface SanityProductDoc {
  _id: string;
  sqlId?: number | null;
  name?: string;
  title?: string;
  description?: string;
  price?: number;
  stock?: number;
  categoryTitle?: string | null;
  firstImageUrl?: string | null;
}

async function runSync() {
  console.log("-----------------------------------------------------------------");
  console.log("Starting Sanity -> MySQL Product Sync");
  console.log(`Sanity Project: ${projectId} (${dataset})`);
  console.log(`MySQL Database: ${dbConfig.database}@${dbConfig.host}`);
  console.log("-----------------------------------------------------------------\n");

  let connection: mysql.Connection | null = null;
  const summary = {
    created: 0,
    updated: 0,
    skipped: 0,
    errors: 0,
  };

  try {
    connection = await mysql.createConnection(dbConfig);
    console.log("Connected to MySQL successfully.");

    // Query all Sanity products with resolved category title and first image URL
    const sanityQuery = `*[_type == "product"] {
      _id,
      sqlId,
      name,
      title,
      description,
      price,
      stock,
      "categoryTitle": category->title,
      "firstImageUrl": coalesce(
        images[0].asset->url,
        images[0].url,
        image.asset->url,
        image
      )
    }`;

    console.log("Fetching products from Sanity...");
    const products: SanityProductDoc[] = await sanityWriteClient.fetch(sanityQuery);
    console.log(`Fetched ${products.length} product(s) from Sanity.\n`);

    const sanityIds = new Set<string>();

    for (const p of products) {
      const sanityId = p._id;
      sanityIds.add(sanityId);

      const name = (p.name || p.title || "Untitled Product").trim().slice(0, 255);
      const description = p.description || "";
      const price = typeof p.price === "number" ? p.price : Number(p.price) || 0;
      const stock = typeof p.stock === "number" ? p.stock : Number(p.stock) || 0;
      const image = (p.firstImageUrl || "/placeholder-product.png").slice(0, 255);
      // MySQL category column is VARCHAR(100), not an enum
      const category = (p.categoryTitle || "General").trim().slice(0, 100);

      try {
        // Check if product already exists by sanity_id
        const [existingRows]: any = await connection.query(
          "SELECT id, name, description, price, image, category, stock FROM products WHERE sanity_id = ? LIMIT 1",
          [sanityId]
        );

        let sqlId: number;

        if (existingRows.length > 0) {
          sqlId = existingRows[0].id;

          // Update existing row
          await connection.query(
            `UPDATE products 
             SET name = ?, description = ?, price = ?, image = ?, category = ?, stock = ? 
             WHERE id = ?`,
            [name, description, price, image, category, stock, sqlId]
          );

          console.log(`[UPDATED] SQL #${sqlId} | Sanity: ${sanityId} | "${name}"`);
          summary.updated++;
        } else {
          // Check if there is an existing row with matching name without sanity_id
          const [matchRows]: any = await connection.query(
            "SELECT id FROM products WHERE name = ? AND (sanity_id IS NULL OR sanity_id = '') LIMIT 1",
            [name]
          );

          if (matchRows.length > 0) {
            sqlId = matchRows[0].id;
            await connection.query(
              `UPDATE products 
               SET sanity_id = ?, description = ?, price = ?, image = ?, category = ?, stock = ? 
               WHERE id = ?`,
              [sanityId, description, price, image, category, stock, sqlId]
            );
            console.log(`[LINKED & UPDATED] SQL #${sqlId} | Sanity: ${sanityId} | "${name}"`);
            summary.updated++;
          } else {
            // Insert new product
            const [insertResult]: any = await connection.query(
              `INSERT INTO products (name, description, price, image, category, stock, sanity_id) 
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [name, description, price, image, category, stock, sanityId]
            );
            sqlId = insertResult.insertId;
            console.log(`[CREATED] SQL #${sqlId} | Sanity: ${sanityId} | "${name}"`);
            summary.created++;
          }
        }

        // Write sqlId back to Sanity if missing or different
        if (p.sqlId !== sqlId) {
          await sanityWriteClient
            .patch(sanityId)
            .set({ sqlId })
            .commit();
          console.log(`  -> Synced sqlId (${sqlId}) back to Sanity document ${sanityId}`);
        }
      } catch (err: any) {
        console.error(`[ERROR] Failed to sync product "${name}" (${sanityId}):`, err.message);
        summary.errors++;
      }
    }

    // Inspect products currently in MySQL to check for deleted Sanity documents (never delete, only log)
    const [allSqlProducts]: any = await connection.query(
      "SELECT id, name, sanity_id FROM products WHERE sanity_id IS NOT NULL AND sanity_id != ''"
    );

    for (const sqlRow of allSqlProducts) {
      if (!sanityIds.has(sqlRow.sanity_id)) {
        console.log(
          `[NOTICE] SQL Product #${sqlRow.id} ("${sqlRow.name}") has sanity_id "${sqlRow.sanity_id}" which no longer exists in Sanity. Row retained in MySQL.`
        );
        summary.skipped++;
      }
    }
  } catch (err: any) {
    console.error("Sync failed with connection or query error:", err.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }

  console.log("\n=================================================================");
  console.log("                     SYNC SUMMARY                                ");
  console.log("=================================================================");
  console.log(`  Created in MySQL : ${summary.created}`);
  console.log(`  Updated in MySQL : ${summary.updated}`);
  console.log(`  Skipped (retained): ${summary.skipped}`);
  console.log(`  Errors           : ${summary.errors}`);
  console.log("=================================================================\n");
}

runSync();
