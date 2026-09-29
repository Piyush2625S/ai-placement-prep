const express = require('express')
const dotenv = require('dotenv')
const cors = require('cors')
const connectDB = require('./config/db')

dotenv.config()
console.log('GROQ KEY:', process.env.GROQ_API_KEY?.substring(0, 8))
connectDB()
const app = express()
app.use(cors({
  origin: function(origin, callback) {
    const allowed = [
      'http://localhost:5173',
      'https://ai-placement-prep-flame.vercel.app',
    ]
    // Allow any vercel.app subdomain during development
    if (!origin || allowed.includes(origin) || origin.endsWith('.vercel.app')) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: false
}))
app.use(express.json())

// Routes
app.use('/api/auth',      require('./routes/auth'))
app.use('/api/questions', require('./routes/questions'))
app.use('/api/sessions',  require('./routes/sessions'))

app.get('/api/models', async (req, res) => {
  const response = await fetch('https://api.groq.com/openai/v1/models', {
    headers: {
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
    }
  })
  const data = await response.json()
  res.json(data)
})

app.get('/', (req, res) => res.json({ message: 'PrepAI API running' }))

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))