
import express from 'express'
import { getEngineers, getMe } from '../controllers/userController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/me', protect, getMe)
router.get('/engineers', protect, getEngineers)

export default router
