// Necessary imports for the server setup
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";

// Initialize the database connection using Drizzle ORM
const db = drizzle("postgresql://postgres@localhost:5432/battery");

// Create a new Hono application instance
const app = new Hono();

// Define a GET endpoint to fetch all questions from the database
app.get("/api/questions", async (c) => {
	const rows = await db.execute(sql`SELECT * FROM question ORDER BY id DESC`);
	console.log("Fetched questions:", rows);
	return c.json({ rows }, 200);
});

// Define a POST endpoint to insert a new question into the database
app.post("/api/questions", async (c) => {
	const body = await c.req.json();

	const category = body.category ?? "library";
	const difficulty = body.difficulty ?? "easy";
	const question = body.question ?? "";
	const answer = body.answer ?? "";

	await db.execute(
		sql`INSERT INTO question (category, difficulty, question, answer) VALUES (${category}, ${difficulty}, ${question}, ${answer})`,
	);
	console.log("Inserted question:", { category, difficulty, question, answer });

	return c.json({ ok: true }, 201);
});

app.delete("/api/questions/:id", async (c) => {
	const { id } = c.req.param();
	await db.execute(sql`DELETE FROM question WHERE id = ${id}`);
	console.log("Deleted question with id:", id);
	return c.json({ ok: true }, 200);
});

app.patch("/api/questions/:id", async (c) => {
	const { id } = c.req.param();
	const body = await c.req.json();
	const category = body.category ?? "";
	const difficulty = body.difficulty ?? "";
	const question = body.question ?? "";
	const answer = body.answer ?? "";
	await db.execute(
		sql`UPDATE question SET category = ${category}, difficulty = ${difficulty}, question = ${question}, answer = ${answer} WHERE id = ${id}`,
	);
	console.log("Updated question with id:", id, {
		category,
		difficulty,
		question,
		answer,
	});
	return c.json({ ok: true }, 200);
});

// Start the server on port 8787
serve({ fetch: app.fetch, port: 8787 });
console.log("Server is running on http://localhost:8787");
