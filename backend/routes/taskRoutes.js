const express = require('express');
const { body, param } = require('express-validator');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { TASK_STATUSES, TASK_PRIORITIES } = require('../models/Task');

const router = express.Router();

// Every task endpoint requires an authenticated user
router.use(protect);

const idParamValidation = [
  param('id').isMongoId().withMessage('Invalid task ID format'),
];

const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ max: 120 })
    .withMessage('Task title cannot exceed 120 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage('Status must be pending, in-progress, or completed'),
  body('priority')
    .optional()
    .isIn(TASK_PRIORITIES)
    .withMessage('Priority must be low, medium, or high'),
  body('dueDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Due date must be a valid date'),
];

const updateTaskValidation = [
  ...idParamValidation,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Task title cannot exceed 120 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage('Status must be pending, in-progress, or completed'),
  body('priority')
    .optional()
    .isIn(TASK_PRIORITIES)
    .withMessage('Priority must be low, medium, or high'),
  body('dueDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Due date must be a valid date'),
];

const updateStatusValidation = [
  ...idParamValidation,
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(TASK_STATUSES)
    .withMessage('Status must be pending, in-progress, or completed'),
];

router
  .route('/')
  .post(createTaskValidation, validateRequest, createTask)
  .get(getTasks);

router
  .route('/:id')
  .get(idParamValidation, validateRequest, getTaskById)
  .put(updateTaskValidation, validateRequest, updateTask)
  .delete(idParamValidation, validateRequest, deleteTask);

router.patch(
  '/:id/status',
  updateStatusValidation,
  validateRequest,
  updateTaskStatus
);

module.exports = router;
