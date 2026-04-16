// Strict mode is enabled for better error handling and to prevent certain actions
"use strict";

// Import necessary hooks and client from React and Hono
import { useEffect, useState } from "react";
import { hc } from "hono/client";

// Initialize the Hono client to communicate with the server
/* Make sure proxy is set up correctly in Vite config to avoid CORS issues during development */
const client = hc("/");

// Define the main App component
/*
	So what is `const App = () => {}` doing here?
	
	const functionName = (parameters) => {functionBody}

	This is called a functions in JavaScript ES6 syntax, 
	also called as "Lambda Functions" in other languages 
	or "Arrow Functions" in JavaScript.

	The main indication of an arrow function is the "=>" syntax, 
	which is a more concise way to write functions compared to traditional function expressions.

	There are two kind of functions in JavaScript with XML (JSX syntax):
	- A pascal cased function name (like App) is a common convention in React to indicate that the function is a component.
	which includes the return statement that returns JSX (a syntax extension for JavaScript that looks similar to HTML) 
	to render the UI.
	- While a camel cased function name (like submit) is typically used for regular functions that are not components. 
*/
const App = () => {
	// State to hold the list of questions and the form data for new questions

	/* 
	So what does `useState` do in React?

	useState returns two values of arrays 
	
	const [get, set] = useState(defaultValue);

	The index 0 is the current state value, and the index 1 is a function that allows you to update that state.
	When you call the update function, it triggers a re-render of the component with the new state value. 
	This is how React manages state and ensures that the UI stays in sync with the underlying data.
	*/
	const [rows, setRows] = useState([]);
	const [form, setForm] = useState(
		/* 
		So what is `{}` here?

		{key: value}

		The `{}` here is an object literal in JavaScript.
		This is similar to tuples in Python, but in JavaScript, we use objects to store key-value pairs instead of tuples.

		It is used to create a new object with the specified properties and values.
		In this case, it initializes the `form` state with an object that has properties for `category`, `difficulty`, `question`, and `answer`, all set to empty strings.
		This object will be used to hold the data for a new question that the user wants to add through the form in the UI.
	*/
		{
			category: "library",
			difficulty: "easy",
			question: "",
			answer: "",
		},
	);
	const [editingId, setEditingId] = useState(null);
	const [editForm, setEditForm] = useState({
		category: "",
		difficulty: "",
		question: "",
		answer: "",
	});

	// Function to load questions from the server
	const load = async () => {
		/* 
			So what is `client.api.questions.$get()` doing here?

			`client.endpoint.url.$httpMethod()` 
			
			is a pattern used in the Hono client to make API requests to the server.

			In this case, `client.api.questions.$get()` is making a GET request to the `/api/questions` endpoint 
			on the server to fetch the list of questions.
			The `$get()` method is a shorthand provided by the Hono client 
			to perform a GET request to the specified endpoint.

			After the request is made, it returns a response object, which we can then call `.json()` on to parse the response data as JSON.

		*/
		const res = await client.api.questions.$get();
		const data = await res.json();
		setRows(data ?? []);
		console.log("Loaded questions:", data);
	};

	const startEdit = (row) => {
		setEditingId(row.id);
		setEditForm({
			/*
				What's the `??` here? 

				The `??` operator is called the nullish coalescing operator in JavaScript.
				
				`ifExisting ?? ifNullish` 
				
				It is used to provide a default value when the left-hand side of the operator is null or undefined.

				In this case, if `row.category` is null or undefined, it will default to an empty string `""`.
				This is useful for ensuring that the form fields are populated with valid values 
				even if some data is missing from the `row` object.
			*/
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

	const deleteQuestion = async (id) => {
		await client.api.questions[":id"].$delete({ param: { id: String(id) } });
		console.log("Deleted question with id:", id);
		load();
	};

	/* 
	useEffect is a hook in React that allows you to perform side effects in function components.

	it accept two arguments: a function that contains the side effect code, and an optional array of dependencies.
	
	the dependencies array tells React when to re-run the effect. If the array is empty, the effect will only run once when the component mounts.
	but when it has dependencies, the effect will run whenever any of those dependencies change. such as a state variable or a prop.

	In this case, the load function is called when the component mounts to fetch the initial list of questions from the server.
	*/
	// useEffect hook to load questions when the app mounts
	useEffect(() => {
		load();
	}, []);

	/*
	So what's the `e` parameter in the submit function?

	The `e` parameter in the `submit` function stands for "event". 
	It is a common convention to use `e` or `event` as the parameter name for event handlers in JavaScript.

	When the form is submitted, the `submit` function is called with an event object that contains information about the event that occurred (in this case, the form submission).

	*/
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
			<h1>Questions</h1>
			{/* JavaScipt Codes must be enclosed by brackets, yes including comments */}
			{/* Form to add a new question with inputs for category, difficulty, question text, and answer */}
			<form onSubmit={submit}>
				{/*	
						So what is the onChange event handler, the `...object`, and value doing in the input field?

						The `onChange` event handler in the input field is a function that gets called whenever
						the value of the input changes (i.e., when the user types something).
						In this case, the `onChange` handler is updating the `form` state with the new value of the input field.
						Specifically, it creates a new object by spreading the existing `form` state (`...form`) 
						and then updates the `category` property with the new value from the input field (`e.target.value`).
						
						The `value` attribute of the input field is set to `form.category`,
						which means that the input field will display the current value of `form.category`.
						In this way, the input field is controlled by React state, 
						and any changes to the input will update the state accordingly.

						the `...object` syntax is called the spread operator in JavaScript, and it allows you 
						to create a new object by copying the properties of an existing object.
						In this case, it is used to create a new object that contains all the properties of the existing `form` state, 
						and then we can override specific properties (like `category`) without mutating the original state object.
						This is important in React because state should be treated as immutable, 
						and using the spread operator helps ensure that we are creating a new state object rather than modifying the existing one.
						*/}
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
					{/* 
						So what is `.map` doing in the code?

						The `.map` method is being used to iterate over the `rows` array
						in comparison to the `for` loop in JavaScript.
						The `rows` array is a state variable that holds the list of questions fetched from the server., 
						which contains the list of questions fetched from the server.
						For each question object `r` in the `rows` array, 
						the `.map` method returns a new JSX element (a table row `<tr>`) 
						that represents that question in the UI.
					*/}
					{/* 
							So what is the `key` attribute in the table row?

							The `key` attribute in the table row is a special attribute in React that helps identify 
							which items in a list have changed, been added, or removed, 
							usually using the unique identifier of the item (like `id` in this case from the database's Primary Key).
							When you render a list of elements in React (like the table rows in this case), 
							you need to provide a unique `key` for each element. 
							This allows React to efficiently update the UI when the list changes, 
							as it can track which items have been modified based on their keys.
					*/}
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
									{/* 
										What's the `:` here? 

										`(condition) ? (expressionIfTrue) : (expressionIfFalse)`

										The `:` in this context is part of the ternary operator in JavaScript, 
										which is a shorthand way of writing an `if-else` statement. 
										
										In this case, the code is checking if `editingId` is equal to `r.id`.
										If it is true, it renders the first block of JSX (the input fields for editing).
										If it is false, it renders the second block of JSX (the display of the question details).
									
									*/}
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
};

export default App;
