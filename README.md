# Project 2: Backend API Development

A simple Node.js backend API that handles application logic for a task tracker. It uses only built-in Node.js modules, so no package installation is required.

## Features

- GET endpoints for API information, health checks, and task data
- POST endpoints for creating tasks and marking tasks complete
- JSON request handling
- Basic validation for user input
- File-backed data storage in `data/tasks.json`
- Node test suite

## Run the API

```bash
npm start
```

The server runs at:

```text
http://127.0.0.1:3000
```

You can use a different port:

```bash
PORT=5000 npm start
```

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | API overview and route list |
| GET | `/health` | Server health status |
| GET | `/api/tasks` | List all tasks |
| GET | `/api/tasks?status=pending` | List pending tasks |
| GET | `/api/tasks?status=completed` | List completed tasks |
| GET | `/api/tasks/:id` | Get a single task |
| POST | `/api/tasks` | Create a task |
| POST | `/api/tasks/:id/complete` | Mark a task complete |

## Example Requests

Create a task:

```bash
curl -X POST http://127.0.0.1:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Submit Project 2","description":"Backend API assignment","priority":"high","dueDate":"2026-06-10"}'
```

List tasks:

```bash
curl http://127.0.0.1:3000/api/tasks
```

Mark a task complete:

```bash
curl -X POST http://127.0.0.1:3000/api/tasks/1/complete
```

## Validation Rules

- `title` is required and must be 3-80 characters.
- `description` is optional and must be at most 300 characters.
- `priority` is optional and must be `low`, `medium`, or `high`.
- `dueDate` is optional and must use `YYYY-MM-DD` format.

## Run Tests

```bash
npm test
```
