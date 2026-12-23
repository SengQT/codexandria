import express from 'express'
import { hello } from './routes/hello.js'

export const app = express()

app.use(express.json())
app.use(express.static('public'))
app.use('/api/hello', hello)
