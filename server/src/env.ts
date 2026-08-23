import { config } from "dotenv";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { z } from "zod";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, "../../.env") });

const envSchema = z.object({
  COGNODB_URI: z.string().min(1, "COGNODB_URI is required"),
  COGNODB_USER: z.string().default("cognodb"),
  COGNODB_PASSWORD: z.string().min(1, "COGNODB_PASSWORD is required"),
  PORT: z.coerce.number().default(3001),
  CLIENT_URL: z.string().default("http://localhost:5173"),
});

export const env = envSchema.parse(process.env);
