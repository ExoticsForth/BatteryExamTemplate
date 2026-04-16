// Strict mode is enabled for better error handling and to prevent certain actions
"use strict";

// Import necessary hooks and client from React and Hono
import { useEffect, useState } from "react";
import { hc } from "hono/client";

// Initialize the Hono client to communicate with the server
const client = hc("/");

// Define the main App component
export default function App() {
	// State to hold the list of questions and the form data for new questions
	const [rows, setRows] = useState([]);
	const [form, setForm] = useState({
		category: "library",
		difficulty: "easy",
		question: "",
		answer: "",
	});

	// Function to load questions from the server
	const load = async () => {
		const res = await client.api.questions.$get();
		const data = await res.json();
		setRows(Array.isArray(data.rows) ? data.rows : []);
		console.log("Loaded questions:", data.rows);
	};

	// useEffect hook to load questions when the app mounts
	useEffect(() => {
		load();
	}, []);

	// Function to handle form submission for adding a new question
	const submit = async (e) => {
		e.preventDefault();
		await client.api.questions.$post({
			json: form,
		});
		setForm((prev) => ({ ...prev, question: "", answer: "" }));
		load();
		console.log("Submitted new question:", form);
	};

	// HTML render the UI for the app, including a form to add new questions and a list of existing questions
	return (
		<div>
			<h1>Battery Question</h1>
			{/* Form to add a new question with inputs for category, difficulty, question text, and answer */}
			<form onSubmit={submit}>
				<input
					placeholder="category"
					value={form.category}
					onChange={(e) => setForm({ ...form, category: e.target.value })}
				/>
				<input
					placeholder="difficulty"
					value={form.difficulty}
					onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
				/>
				<input
					placeholder="question"
					value={form.question}
					onChange={(e) => setForm({ ...form, question: e.target.value })}
				/>
				<input
					placeholder="answer"
					value={form.answer}
					onChange={(e) => setForm({ ...form, answer: e.target.value })}
				/>
				<button type="submit">Add</button>
			</form>

			{/* List of questions fetched from the server, displaying the question, category, difficulty, and answer */}
			<ul>
				{rows.map((r) => (
					<li key={r.id}>
						<strong>{r.question}</strong> | {r.category} | {r.difficulty}
						<br />
						{r.answer}
					</li>
				))}
			</ul>
		</div>
	);
}
