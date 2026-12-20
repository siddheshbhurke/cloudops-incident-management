
import 'dotenv/config'
import mongoose from 'mongoose'
import readline from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import User from '../models/User.js'

const rl = readline.createInterface({ input, output })

async function createAdmin() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not configured.')
    }

    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB.')

    const existingAdmin = await User.exists({ role: 'Admin' })

    if (existingAdmin) {
      console.log('An Admin account already exists. No changes made.')
      return
    }

    const name = (await rl.question('Admin name: ')).trim()
    const email = (await rl.question('Admin email: ')).trim().toLowerCase()
    const password = await rl.question('Admin password (min 8 characters): ')

    if (name.length < 2 || name.length > 60) {
      throw new Error('Name must contain 2-60 characters.')
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Enter a valid email address.')
    }

    if (password.length < 8) {
      throw new Error('Password must contain at least 8 characters.')
    }

    const existingUser = await User.findOne({ email })

    if (existingUser) {
      throw new Error(
        'This email already belongs to an account. Use another email.'
      )
    }

    await User.create({
      name,
      email,
      password,
      role: 'Admin',
    })

    console.log(`Admin account created successfully for ${email}.`)
  } catch (error) {
    console.error('Admin creation failed:', error.message)
    process.exitCode = 1
  } finally {
    rl.close()
    await mongoose.disconnect()
  }
}

createAdmin()
