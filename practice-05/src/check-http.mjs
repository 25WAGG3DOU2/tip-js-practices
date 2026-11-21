import { createApiClient } from "./api-client.js";
import { createTaskApi } from "./task-api.js";

const api = createTaskApi(createApiClient({ baseUrl: "http://127.0.0.1:5505/api" }));

try {
  await api.getTaskById(999);
} catch (error) {
  console.log("kind:", error.kind);
  console.log("status:", error.status);
  console.log("code:", error.code);
  console.log("details:", error.details);
}