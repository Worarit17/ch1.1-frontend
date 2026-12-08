import { Router } from 'express'
import { prisma } from '../prisma'

const router = Router()

function readTaskFields(body: unknown) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return null
  }

  const { title, description } = body as Record<string, unknown>

  if (
    title !== undefined &&
    (typeof title !== 'string' || title.trim() === '')
  ) {
    return null
  }

  if (
    description !== undefined &&
    description !== null &&
    typeof description !== 'string'
  ) {
    return null
  }

  return {
    ...(title !== undefined && { title: title.trim() }),
    ...(description !== undefined && { description }),
  }
}

// POST /api/tasks
// Create task
router.post('/', async (req, res) => {
  const fields = readTaskFields(req.body)

  if (!fields || typeof fields.title !== 'string') {
    return res.status(400).json({
      message: 'Invalid task data',
    })
  }

  try {
    const task = await prisma.task.create({
      data: {
        title: fields.title,
        description: fields.description ?? null,
      },
    })

    return res.status(201).json(task)
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to create task',
    })
  }
})

// GET /api/tasks
// Get all tasks and search by title
router.get('/', async (req, res) => {
  try {
    const q = String(req.query.q ?? '').trim()

    const tasks = await prisma.task.findMany({
      where: q
        ? {
            title: {
              contains: q,
              mode: 'insensitive',
            },
          }
        : {},
      orderBy: {
        createdAt: 'desc',
      },
    })

    return res.json(tasks)
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to get tasks',
    })
  }
})

// GET /api/tasks/:id
// Get task by ID
router.get('/:id', async (req, res) => {
  try {
    const task = await prisma.task.findUnique({
      where: {
        id: req.params.id,
      },
    })

    if (!task) {
      return res.status(404).json({
        message: 'Task not found',
      })
    }

    return res.json(task)
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to get task',
    })
  }
})

// PATCH /api/tasks/:id
// Update task
router.patch('/:id', async (req, res) => {
  const fields = readTaskFields(req.body)

  if (!fields || Object.keys(fields).length === 0) {
    return res.status(400).json({
      message: 'Invalid task data',
    })
  }

  try {
    const task = await prisma.task.update({
      where: {
        id: req.params.id,
      },
      data: fields,
    })

    return res.json(task)
  } catch (error) {
    return res.status(404).json({
      message: 'Task not found',
    })
  }
})

// DELETE /api/tasks/:id
// Delete task
router.delete('/:id', async (req, res) => {
  try {
    const task = await prisma.task.delete({
      where: {
        id: req.params.id,
      },
    })

    return res.json({
      message: 'Task deleted successfully',
      task,
    })
  } catch (error) {
    return res.status(404).json({
      message: 'Task not found',
    })
  }
})

export default router