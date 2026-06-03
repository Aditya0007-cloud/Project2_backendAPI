const fs = require("node:fs/promises");
const path = require("node:path");

const defaultDataFile = path.join(__dirname, "..", "data", "tasks.json");

class TaskStore {
  constructor(dataFile = defaultDataFile) {
    this.dataFile = dataFile;
  }

  async list(status) {
    const tasks = await this.#readTasks();

    if (!status) {
      return tasks;
    }

    return tasks.filter(task => task.status === status);
  }

  async findById(id) {
    const tasks = await this.#readTasks();
    return tasks.find(task => task.id === id) ?? null;
  }

  async create(input) {
    const tasks = await this.#readTasks();
    const now = new Date().toISOString();
    const nextId = tasks.reduce((largest, task) => Math.max(largest, task.id), 0) + 1;

    const task = {
      id: nextId,
      title: input.title,
      description: input.description,
      priority: input.priority,
      dueDate: input.dueDate,
      status: "pending",
      createdAt: now,
      completedAt: null
    };

    tasks.push(task);
    await this.#writeTasks(tasks);
    return task;
  }

  async complete(id) {
    const tasks = await this.#readTasks();
    const task = tasks.find(item => item.id === id);

    if (!task) {
      return null;
    }

    if (task.status !== "completed") {
      task.status = "completed";
      task.completedAt = new Date().toISOString();
      await this.#writeTasks(tasks);
    }

    return task;
  }

  async #readTasks() {
    try {
      const file = await fs.readFile(this.dataFile, "utf8");
      const parsed = JSON.parse(file);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      if (error.code === "ENOENT") {
        return [];
      }

      throw error;
    }
  }

  async #writeTasks(tasks) {
    await fs.mkdir(path.dirname(this.dataFile), { recursive: true });
    await fs.writeFile(this.dataFile, JSON.stringify(tasks, null, 2));
  }
}

module.exports = {
  TaskStore
};
