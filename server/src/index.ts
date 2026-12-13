import express from 'express'
import cors from 'cors'
import groupRoutes from './routes'

const app = express()
const port = Number(process.env.PORT) || 3000

app.use(cors())
app.use(express.json())
app.use('/api/groups', groupRoutes)

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`)
})
