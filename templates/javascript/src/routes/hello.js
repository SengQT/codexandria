import { Router } from 'express'
import { greeting } from '../services/greeting.js'

export const hello = Router()

hello.get('/', (request, response) => {
  response.json({ message: greeting('{{name}}') })
})
