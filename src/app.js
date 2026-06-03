const { methodNotAllowed, notFound, readJsonBody, sendJson } = require("./http");
const { TaskStore } = require("./storage");
const { validateTaskInput } = require("./validation");

function createApp(options = {}) {
  const store = options.store ?? new TaskStore();

  return async function app(req, res) {
    const url = new URL(req.url, "http://localhost");

    setCorsHeaders(res);

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    try {
      if (url.pathname === "/") {
        return handleHome(req, res);
      }

      if (url.pathname === "/health") {
        return handleHealth(req, res);
      }

      if (url.pathname === "/api/tasks") {
        return handleTasksCollection(req, res, url, store);
      }

      const taskMatch = url.pathname.match(/^\/api\/tasks\/(\d+)$/);
      if (taskMatch) {
        return handleTaskItem(req, res, store, Number(taskMatch[1]));
      }

      const completeMatch = url.pathname.match(/^\/api\/tasks\/(\d+)\/complete$/);
      if (completeMatch) {
        return handleTaskComplete(req, res, store, Number(completeMatch[1]));
      }

      return notFound(res);
    } catch (error) {
      return sendJson(res, 500, {
        error: "Internal server error",
        message: error.message
      });
    }
  };
}

function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function handleHome(req, res) {
  if (req.method !== "GET") {
    return methodNotAllowed(res, ["GET"]);
  }

  return sendJson(res, 200, {
    name: "Project 2 Backend API",
    description: "A simple task tracker API with GET/POST endpoints and validation.",
    endpoints: [
      "GET /health",
      "GET /api/tasks",
      "GET /api/tasks?status=pending",
      "GET /api/tasks/:id",
      "POST /api/tasks",
      "POST /api/tasks/:id/complete"
    ]
  });
}

function handleHealth(req, res) {
  if (req.method !== "GET") {
    return methodNotAllowed(res, ["GET"]);
  }

  return sendJson(res, 200, {
    status: "ok",
    timestamp: new Date().toISOString()
  });
}

async function handleTasksCollection(req, res, url, store) {
  if (req.method === "GET") {
    const status = url.searchParams.get("status");

    if (status && !["pending", "completed"].includes(status)) {
      return sendJson(res, 400, {
        error: "Validation failed",
        details: ["status must be pending or completed."]
      });
    }

    const tasks = await store.list(status);
    return sendJson(res, 200, {
      count: tasks.length,
      tasks
    });
  }

  if (req.method === "POST") {
    let body;

    try {
      body = await readJsonBody(req);
    } catch (error) {
      return sendJson(res, 400, {
        error: "Invalid JSON",
        message: error.message
      });
    }

    const validation = validateTaskInput(body);

    if (!validation.valid) {
      return sendJson(res, 400, {
        error: "Validation failed",
        details: validation.errors
      });
    }

    const task = await store.create(validation.data);
    return sendJson(res, 201, {
      message: "Task created successfully.",
      task
    });
  }

  return methodNotAllowed(res, ["GET", "POST"]);
}

async function handleTaskItem(req, res, store, id) {
  if (req.method !== "GET") {
    return methodNotAllowed(res, ["GET"]);
  }

  const task = await store.findById(id);

  if (!task) {
    return sendJson(res, 404, {
      error: "Task not found",
      message: `No task exists with id ${id}.`
    });
  }

  return sendJson(res, 200, {
    task
  });
}

async function handleTaskComplete(req, res, store, id) {
  if (req.method !== "POST") {
    return methodNotAllowed(res, ["POST"]);
  }

  const task = await store.complete(id);

  if (!task) {
    return sendJson(res, 404, {
      error: "Task not found",
      message: `No task exists with id ${id}.`
    });
  }

  return sendJson(res, 200, {
    message: "Task marked as completed.",
    task
  });
}

module.exports = {
  createApp
};
