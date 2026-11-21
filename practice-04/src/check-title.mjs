import { validateTaskDraft } from "./form-validation.js";

const tasks = [];
const base = { id: "20", priority: "high" };

console.log("1:", validateTaskDraft({ ...base, title: "  Изучить localStorage  " }, tasks));
console.log("2:", validateTaskDraft({ ...base, title: "  " }, tasks));