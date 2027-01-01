import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET() {
  const file = await readFile(path.join(process.cwd(), "public", "og-image.jpg"));

  return new Response(file, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
