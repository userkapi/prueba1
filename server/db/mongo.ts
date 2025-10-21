import { MongoClient, Db, Collection, ObjectId, ServerApiVersion } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  // Do not throw at import time to allow build; runtime errors will be clearer
  // eslint-disable-next-line no-console
  console.warn("MONGODB_URI is not set. MongoDB features will be disabled until it is provided.");
}

let client: MongoClient | null = null;
let db: Db | null = null;

const DB_NAME = process.env.MONGODB_DB || "tioskap";
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function getMongoClient(): Promise<MongoClient> {
  // If we have a client, verify it's still usable by pinging the server.
  if (client) {
    try {
      await client.db().admin().ping();
      return client;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn("MongoDB ping failed, reconnecting...", err instanceof Error ? err.message : String(err));
      // If ping fails, close and recreate
      try {
        await client.close();
      } catch (_) {}
      client = null;
    }
  }

  if (!uri) throw new Error("MONGODB_URI is not configured");

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      // eslint-disable-next-line no-console
      console.log(`MongoDB connection attempt ${attempt}/${MAX_RETRIES}...`);

      const clientOptions = {
        serverApi: {
          version: ServerApiVersion.v1,
          strict: true,
          deprecationErrors: true
        },
        // Add SSL/TLS configuration for better compatibility
        ssl: true,
        tlsAllowInvalidCertificates: false,
        tlsInsecure: false,
        // Connection pool settings for serverless environments
        maxPoolSize: 10,
        minPoolSize: 1,
        // Timeout settings
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        // Retry and heartbeat settings
        retryWrites: true,
        retryReads: true,
        heartbeatFrequencyMS: 10000,
        // Add connection timeout
        connectTimeoutMS: 10000
      };

      client = new MongoClient(uri, clientOptions);
      await client.connect();

      // Test the connection
      await client.db().admin().ping();
      // eslint-disable-next-line no-console
      console.log("✓ MongoDB connection established successfully");

      return client;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      // eslint-disable-next-line no-console
      console.error(`MongoDB connection attempt ${attempt} failed:`, lastError.message);

      try {
        if (client) await client.close();
      } catch (_) {}
      client = null;

      if (attempt < MAX_RETRIES) {
        const delayMs = RETRY_DELAY_MS * attempt;
        // eslint-disable-next-line no-console
        console.log(`Retrying in ${delayMs}ms...`);
        await sleep(delayMs);
      }
    }
  }

  throw new Error(`Failed to connect to MongoDB after ${MAX_RETRIES} attempts: ${lastError?.message || 'Unknown error'}`);
}

export async function getDb(): Promise<Db> {
  if (db) return db;
  const cli = await getMongoClient();
  db = cli.db(DB_NAME);
  return db;
}

export async function getCollection<T = any>(name: string): Promise<Collection<T>> {
  const database = await getDb();
  return database.collection<T>(name);
}

export { ObjectId };
