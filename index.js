require('dotenv').config()
const express = require('express')
const cors = require('cors')
const prisma = require('./prisma')

const app = express()
app.use(cors())
app.use(express.json())

// GET all tasks
app.get('/tasks', async (req, res) => {
    try {
        const tasks = await prisma.task.findMany({
            orderBy: { createdAt: 'desc' }
        })
        res.json(tasks)
    } catch (error) {
        res.status(500).json({ error: 'Something went wrong' })
    }
})

// GET tasks with filter (all, pending, completed)
app.get('/tasks/filter/:status', async (req, res) => {
    try {
        const status = req.params.status
        let tasks

        if (status === 'completed') {
            tasks = await prisma.task.findMany({
                where: { completed: true },
                orderBy: { createdAt: 'desc' }
            })
        } else if (status === 'pending') {
            tasks = await prisma.task.findMany({
                where: { completed: false },
                orderBy: { createdAt: 'desc' }
            })
        } else {
            tasks = await prisma.task.findMany({
                orderBy: { createdAt: 'desc' }
            })
        }

        res.json(tasks)
    } catch (error) {
        res.status(500).json({ error: 'Something went wrong' })
    }
})

// POST create task
app.post('/tasks', async (req, res) => {
    try {
        const { title, description, priority, deadline } = req.body

        // Validation
        if (!title) {
            return res.status(400).json({ error: 'Title is required' })
        }

        if (!priority) {
            return res.status(400).json({ error: 'Priority is required' })
        }

        // Validate deadline is not in the past
        if (deadline) {
            const deadlineDate = new Date(deadline)
            const today = new Date()
            today.setHours(0, 0, 0, 0)

            if (deadlineDate < today) {
                return res.status(400).json({ error: 'Deadline cannot be in the past' })
            }
        }

        const task = await prisma.task.create({
            data: {
                title,
                description,
                priority,
                deadline: deadline ? new Date(deadline) : null
            }
        })

        res.status(201).json(task)
    } catch (error) {
        res.status(500).json({ error: 'Something went wrong' })
    }
})

// PATCH update task
app.patch('/tasks/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id)
        const { title, description, priority, deadline, completed } = req.body

        const task = await prisma.task.update({
            where: { id },
            data: {
                title,
                description,
                priority,
                deadline: deadline ? new Date(deadline) : null,
                completed
            }
        })

        res.json(task)
    } catch (error) {
        res.status(404).json({ error: 'Task not found' })
    }
})

// PATCH mark task as complete
app.patch('/tasks/:id/complete', async (req, res) => {
    try {
        const id = parseInt(req.params.id)

        const task = await prisma.task.update({
            where: { id },
            data: { completed: true }
        })

        res.json(task)
    } catch (error) {
        res.status(404).json({ error: 'Task not found' })
    }
})

// DELETE task
app.delete('/tasks/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id)

        await prisma.task.delete({ where: { id } })
        res.status(204).end()
    } catch (error) {
        res.status(404).json({ error: 'Task not found' })
    }
})

app.listen(3000, () => {
    console.log('TaskTracker API running on port 3000')
})