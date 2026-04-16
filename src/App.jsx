"use strict";

import { useEffect, useState } from "react";
import { hc } from "hono/client";

const client = hc("/");

export default function App() {
	const [rows, setRows] = useState([]);
	const [form, setForm] = useState({
		category: "library",
		difficulty: "easy",
		question: "",
		answer: "",
	});

	const load = async () => {
		const res = await client.api.questions.$get();
		const data = await res.json();
		setRows(Array.isArray(data.rows) ? data.rows : []);
	};

	useEffect(() => {
		load();
	}, []);

	const submit = async (e) => {
		e.preventDefault();
		await client.api.questions.$post({
			json: form,
		});
		setForm((prev) => ({ ...prev, question: "", answer: "" }));
		load();
	};

	return (
		<div>
			<h1>Battery Question</h1>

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
