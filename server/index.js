import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";

const db = drizzle("postgresql://postgres@localhost:5432/battery");
const app = new Hono();

app.get("/api/questions", async (c) => {
	const rows = await db.execute(sql`SELECT * FROM question ORDER BY id DESC`);
	return c.json({ rows }, 200);
});

app.post("/api/questions", async (c) => {
	const body = await c.req.json();

	const category = body.category ?? "library";
	const difficulty = body.difficulty ?? "easy";
	const question = body.question ?? "";
	const answer = body.answer ?? "";

	await db.execute(
		sql`INSERT INTO question (category, difficulty, question, answer) VALUES (${category}, ${difficulty}, ${question}, ${answer})`,
	);

	return c.json({ ok: true }, 201);
});

serve({ fetch: app.fetch, port: 8787 });
console.log("Server is running on http://localhost:8787");

export default app;
