// Necessary imports for the server setup
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";

/* 
	So what is `Hono()` doing here?

	const appName = Hono();

	Hono is a web framework for building APIs and web applications.
	It's comparable to `Express.js` in the Node.js ecosystem but is designed to be more lightweight and performant.
	perfect for battery exam template since we just need a simple API to manage API
	without the overhead of a full-featured framework.
	It's also similar to `Flask` in the Python ecosystem, in Java it's `Spring Boot`, and in `Ruby on Rails` for Ruby.

	Its a function that creates a new instance of the Hono application, 
	which we can use to define our API routes and middleware.

	In this case, we are creating a new Hono application instance t
	hat will handle our API requests for managing questions in our PostgreSQL database.
*/
// Create a new Hono application instance
const app = new Hono();
const port = 8787;

/*
	So what is `drizzle` doing here?

	drizzle(databaseURL)

	Its a function that takes a database URL as an argument 
	and returns a database client instance that we can use to interact with our PostgreSQL database. 
	In this case, we are connecting to a local PostgreSQL database named "battery" using the default "postgres" user.

*/
// Initialize the database connection using Drizzle ORM
const db = drizzle("postgresql://postgres@localhost:5432/battery");

/*
	So what is `app.get`, `app.post`, `app.delete`, and `app.patch` doing here?

	`app.httpMethod(endpointURL, handlerFunction)`

	So remember we intialized our Hono application with `const app = Hono();` 
	and now we are using that `app` instance to define our API routes.

	These are methods provided by the Hono framework to define API endpoints for handling HTTP requests.
	- `app.get` defines a GET endpoint to fetch all questions from the database.
	- `app.post` defines a POST endpoint to insert a new question into the database.
	- `app.delete` defines a DELETE endpoint to remove a question by its ID.
	- `app.patch` defines a PATCH endpoint to update an existing question by its ID.

	In CRUD operations, these correspond to:
	- Create: `POST`
	- Read: `GET`
	- Update: `PATCH`
	- Delete: `DELETE`

	In this scenario:
	- The GET endpoint retrieves all questions from the database and returns them as JSON.
	- The POST endpoint accepts a JSON payload to create a new question in the database.
	- The DELETE endpoint removes a question based on its ID.
	- The PATCH endpoint updates an existing question based on its ID with the provided data.

*/

// Define a simple GET endpoint at the root URL to test the server
app.get("/", (c) => {
	console.log("Received request at /");
	return c.text("Two Takes, Cutie?!");
});

// Define a GET endpoint to fetch all questions from the database
app.get("/api/questions", async (c) => {
	const rows = await db.execute(sql`SELECT * FROM question ORDER BY id DESC`);
	console.log("Fetched questions:", rows);

	/* 
		So what is `return c.json()` doing here?

		`return c.json()`

		Its a method provided by the Hono framework to send a JSON response back to the client.

		In this case, after successfully inserting the new question into the database, 
		we use `c.json()` to send a JSON response including the rows we fetched from the database,
		which contains all the questions.
	*/
	return c.json(rows);
});

// Define a GET endpoint to search question based on question text
app.get("/api/questions/search", async (c) => {
	/*
		So what is `c.req.query()` doing here?

		`c.req.query("queryParamName")`

		Its a method provided by the Hono framework to access query parameters from the incoming request URL.
		In the URI, query parameters are the part of the URL that comes after the `?` symbol 
		and are typically used to pass additional data to the server.

		In this case, when a client sends a GET request to the `/api/questions/search` endpoint 
		with a query parameter (e.g., `/api/questions/search?query=hono`),
		this method will retrieve the value of the `query` parameter from the URL, 
		which we can then use to filter our database query to search for questions that match the query text.

	*/
	const query = c.req.query("query") ?? "";
	const rows = await db.execute(
		sql`SELECT * FROM question WHERE question ILIKE ${`%${query}%`} ORDER BY question DESC`,
	);
	console.log("Searched questions with query:", query, "Results:", rows);
	return c.json(rows);
});

// Define a POST endpoint to insert a new question into the database
app.post("/api/questions", async (c) => {
	/*
		So what is `c.req.json()` doing here?

		`c.req.json()`
		
		Its a method provided by the Hono framework to parse the incoming request body as JSON.

		In this case, when a client sends a POST request to the `/api/questions` endpoint with a JSON payload containing the question details (category, difficulty, question text, and answer), 
		this method will read that payload and convert it into a JavaScript object that we can work with in our server code.
	*/
	const body = await c.req.json();

	const category = body.category ?? "";
	const difficulty = body.difficulty ?? "";
	const question = body.question ?? "";
	const answer = body.answer ?? "";

	/* 
		So what is `.execute(sql)` doing here?

		`db.execute(sql`SQL_QUERY`)`

		So remember we initialized our database connection with 
		`const db = drizzle("postgresql://postgres@localhost:5432/battery");`

		The `execute` method is a function provided by the Drizzle ORM to run raw SQL queries against the database.

		In this case, we are using a tagged template literal with `sql` to construct a parameterized SQL query 
		that inserts a new question into the `question` table.

		The query is: INSERT INTO question (category, difficulty, question, answer) VALUES (?, ?, ?, ?)

		The values for category, difficulty, question, and answer are safely injected into the query using parameterization, 
		which helps prevent SQL injection attacks. 
		but for exam we dont really need SQL injection protection since its just a local project,
		but its easier to use parameterized queries with Drizzle ORM than to manually sanitize inputs.

	*/
	await db.execute(
		sql`INSERT INTO question (category, difficulty, question, answer) VALUES (${category}, ${difficulty}, ${question}, ${answer})`,
	);
	/* 
		It's a good practice to log the database transactions for debugging purposes 
		so that we can verify that the data is being procssed correctly into the database.
	*/
	console.log("Inserted question:", {
		category,
		difficulty,
		question,
		answer,
	});

	return c.json({ ok: true }, 200);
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
serve({ fetch: app.fetch, port });

const versionQuery = await db.execute(sql`SELECT version();`);
console.log(`Database connected using ${versionQuery[0].version}`);
console.log(`Server is running on http://localhost:${port}`);
