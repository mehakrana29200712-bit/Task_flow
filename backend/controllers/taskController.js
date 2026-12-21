const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');

/**
 * Escapes special RegExp characters so user search input is treated as literal text.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Fetches a task by ID and verifies it belongs to the requesting user.
 */
const findAuthorizedTask = async (taskId, userId) => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  if (task.user.toString() !== userId.toString()) {
    throw new ApiError(403, 'You do not have permission to access this task.');
  }
  return task;
};

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 * @access  Private
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    const task = await Task.create({
      title,
      description: description || '',
      status: status || 'pending',
      priority: priority || 'medium',
      dueDate: dueDate || null,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all tasks for the logged-in user (with search, filter, sort, and stats)
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = async (req, res, next) => {
  try {
    const {
      search,
      status,
      priority,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const filter = { user: req.user._id };

    if (status && ['pending', 'in-progress', 'completed'].includes(status)) {
      filter.status = status;
    }

    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const allowedSortFields = ['createdAt', 'dueDate'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDirection = order === 'asc' ? 1 : -1;

    const [tasks, statusAggregation] = await Promise.all([
      Task.find(filter).sort({ [sortField]: sortDirection, createdAt: -1 }),
      Task.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const stats = {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
    };

    for (const item of statusAggregation) {
      stats.total += item.count;
      if (item._id === 'pending') stats.pending = item.count;
      if (item._id === 'in-progress') stats.inProgress = item.count;
      if (item._id === 'completed') stats.completed = item.count;
    }

    res.status(200).json({
      success: true,
      count: tasks.length,
      stats,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single task by ID
 * @route   GET /api/tasks/:id
 * @access  Private
 */
const getTaskById = async (req, res, next) => {
  try {
    const task = await findAuthorizedTask(req.params.id, req.user._id);

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing task
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await findAuthorizedTask(req.params.id, req.user._id);

    const updatableFields = ['title', 'description', 'status', 'priority', 'dueDate'];
    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field] === '' && field === 'dueDate' ? null : req.body[field];
      }
    }

    const updatedTask = await task.save();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      data: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update only the status of a task
 * @route   PATCH /api/tasks/:id/status
 * @access  Private
 */
const updateTaskStatus = async (req, res, next) => {
  try {
    const task = await findAuthorizedTask(req.params.id, req.user._id);
    task.status = req.body.status;
    const updatedTask = await task.save();

    res.status(200).json({
      success: true,
      message: 'Task status updated.',
      data: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await findAuthorizedTask(req.params.id, req.user._id);
    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
