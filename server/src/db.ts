import neo4j, { Driver, Session } from "neo4j-driver";
import { env } from "./env.js";

let driver: Driver | null = null;

export function getDriver(): Driver {
  if (!driver) {
    driver = neo4j.driver(
      env.COGNODB_URI,
      neo4j.auth.basic(env.COGNODB_USER, env.COGNODB_PASSWORD)
    );
  }
  return driver;
}

export async function verifyConnection(): Promise<boolean> {
  const d = getDriver();
  try {
    await d.verifyConnectivity();
    return true;
  } catch {
    return false;
  }
}

export async function withSession<T>(
  fn: (session: Session) => Promise<T>
): Promise<T> {
  const session = getDriver().session();
  try {
    return await fn(session);
  } finally {
    await session.close();
  }
}

export async function closeDriver(): Promise<void> {
  if (driver) {
    await driver.close();
    driver = null;
  }
}
