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

export async function getMongoClient(): Promise<MongoClient> {
  // If we have a client, verify it's still usable by pinging the server.
  if (client) {
    try {
      await client.db().admin().ping();
      return client;
    } catch (err) {
      // If ping fails, close and recreate
      try {
        await client.close();
      } catch (_) {}
      client = null;
    }
  }

  if (!uri) throw new Error("MONGODB_URI is not configured");
  client = new MongoClient(uri, { serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true } });
  await client.connect();
  return client;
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
