
import User from '../models/User.js'

export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  })
}

export const getEngineers = async (req, res, next) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({
        success: false,
        message: 'Only administrators can view the engineer directory.',
      })
    }

    const engineers = await User.find({ role: 'Engineer' })
      .select('_id name email role')
      .sort({ name: 1 })
      .lean()

    return res.status(200).json({
      success: true,
      engineers,
    })
  } catch (error) {
    next(error)
  }
}
