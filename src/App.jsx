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
	const [editingId, setEditingId] = useState(null);
	const [editForm, setEditForm] = useState({
		category: "",
		difficulty: "",
		question: "",
		answer: "",
	});

	const startEdit = (row) => {
		setEditingId(row.id);
		setEditForm({
			category: row.category ?? "",
			difficulty: row.difficulty ?? "",
			question: row.question ?? "",
			answer: row.answer ?? "",
		});
	};

	const cancelEdit = () => {
		setEditingId(null);
		setEditForm({ category: "", difficulty: "", question: "", answer: "" });
	};

	const saveEdit = async (id) => {
		await client.api.questions[":id"].$patch({
			param: { id: String(id) },
			json: editForm,
		});
		cancelEdit();
		await load();
	};

	// Function to load questions from the server
	const load = async () => {
		const res = await client.api.questions.$get();
		const data = await res.json();
		setRows(Array.isArray(data.rows) ? data.rows : []);
		console.log("Loaded questions:", data);
	};

	const deleteQuestion = async (id) => {
		await client.api.questions[":id"].$delete({ param: { id: String(id) } });
		console.log("Deleted question with id:", id);
		load();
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
			<table>
				<thead>
					<tr>
						<th>Question</th>
						<th>Category</th>
						<th>Difficulty</th>
						<th>Answer</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((r) => (
						<tr key={r.id}>
							{editingId === r.id ? (
								<>
									<td>
										<input
											value={editForm.question}
											onChange={(e) =>
												setEditForm({ ...editForm, question: e.target.value })
											}
										/>
									</td>
									<td>
										<input
											value={editForm.category}
											onChange={(e) =>
												setEditForm({ ...editForm, category: e.target.value })
											}
										/>
									</td>
									<td>
										<input
											value={editForm.difficulty}
											onChange={(e) =>
												setEditForm({ ...editForm, difficulty: e.target.value })
											}
										/>
									</td>
									<td>
										<input
											value={editForm.answer}
											onChange={(e) =>
												setEditForm({ ...editForm, answer: e.target.value })
											}
										/>
									</td>
									<td>
										<button type="button" onClick={() => saveEdit(r.id)}>
											Save
										</button>
										<button type="button" onClick={cancelEdit}>
											Cancel
										</button>
									</td>
								</>
							) : (
								<>
									<td>{r.question}</td>
									<td>{r.category}</td>
									<td>{r.difficulty}</td>
									<td>{r.answer}</td>
									<td>
										<button type="button" onClick={() => startEdit(r)}>
											Edit
										</button>
									</td>
									<td>
										<button onClick={() => deleteQuestion(r.id)}>Delete</button>
									</td>
								</>
							)}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
