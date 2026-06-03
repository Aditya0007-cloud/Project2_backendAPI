const assert = require("node:assert/strict");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createApp } = require("../src/app");
const { TaskStore } = require("../src/storage");

async function startTestServer() {
  const dataFile = path.join(os.tmpdir(), `tasks-${Date.now()}-${Math.random()}.json`);
  const app = createApp({ store: new TaskStore(dataFile) });
  const server = http.createServer(app);

  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));

  const { port } = server.address();

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise(resolve => server.close(resolve))
  };
}

test("GET /health returns ok", async () => {
  const server = await startTestServer();

  try {
    const response = await fetch(`${server.baseUrl}/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.status, "ok");
  } finally {
    await server.close();
  }
});

test("POST /api/tasks creates a valid task", async () => {
  const server = await startTestServer();

  try {
    const response = await fetch(`${server.baseUrl}/api/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: "Finish backend API",
        description: "Add GET and POST routes.",
        priority: "high",
        dueDate: "2026-06-10"
      })
    });
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.task.id, 1);
    assert.equal(body.task.title, "Finish backend API");
    assert.equal(body.task.status, "pending");
  } finally {
    await server.close();
  }
});

test("POST /api/tasks rejects invalid input", async () => {
  const server = await startTestServer();

  try {
    const response = await fetch(`${server.baseUrl}/api/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: "No",
        priority: "urgent",
        dueDate: "2026-02-31"
      })
    });
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.error, "Validation failed");
    assert.ok(body.details.length >= 3);
  } finally {
    await server.close();
  }
});

test("GET /api/tasks supports status filtering", async () => {
  const server = await startTestServer();

  try {
    await fetch(`${server.baseUrl}/api/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: "Pending task"
      })
    });

    const listResponse = await fetch(`${server.baseUrl}/api/tasks?status=pending`);
    const listBody = await listResponse.json();

    assert.equal(listResponse.status, 200);
    assert.equal(listBody.count, 1);
    assert.equal(listBody.tasks[0].title, "Pending task");
  } finally {
    await server.close();
  }
});

test("POST /api/tasks/:id/complete marks a task complete", async () => {
  const server = await startTestServer();

  try {
    const createResponse = await fetch(`${server.baseUrl}/api/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: "Complete me"
      })
    });
    const createBody = await createResponse.json();

    const completeResponse = await fetch(`${server.baseUrl}/api/tasks/${createBody.task.id}/complete`, {
      method: "POST"
    });
    const completeBody = await completeResponse.json();

    assert.equal(completeResponse.status, 200);
    assert.equal(completeBody.task.status, "completed");
    assert.ok(completeBody.task.completedAt);
  } finally {
    await server.close();
  }
});
