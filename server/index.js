import express from 'express'
import connectDB from './lib/connectdb.js'
import authroute from './routes/route.js'
import dotenv from 'dotenv'
import cookieParser from 'cookie-parser'
import cors from 'cors'

dotenv.config() 
const port = process.env.PORT || 8000
const app = express()

// Allow client domain to make requests with cookies attached (withCredentials)
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));

app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authroute)

app.listen(port, async() => {
  console.log(`Server is running on port ${port}`)
  await connectDB()
})