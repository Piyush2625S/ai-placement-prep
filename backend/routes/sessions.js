const express = require('express')
const router = express.Router()
const protect = require('../middleware/auth')
const Session = require('../models/Session')

// 1. POST / — save session
router.post('/', protect, async (req, res) => {
  try {
    const { company, companyName, round, roundName, answers } = req.body
    const totalScore = answers.reduce((sum, a) => sum + a.score, 0)
    const session = await Session.create({
      userId: req.userId,
      company, companyName, round, roundName,
      answers, totalScore,
      maxScore: answers.length * 10,
      completed: true,
    })
    res.status(201).json({ session })
  } catch (error) {
    res.status(500).json({ message: 'Failed to save session', error: error.message })
  }
})

// 2. GET /summary — MUST be before /:id
router.get('/summary', protect, async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.userId, completed: true })
      .select('company round totalScore maxScore')

    const summary = {}
    let totalSessions = 0
    const roundsSet    = new Set()
    const companiesSet = new Set()

    sessions.forEach(s => {
      if (!summary[s.company]) {
        summary[s.company] = { dsa: 0, technical: 0, aptitude: 0, hr: 0 }
      }
      if (summary[s.company][s.round] !== undefined) {
        summary[s.company][s.round]++
      }
      totalSessions++
      roundsSet.add(s.round)
      companiesSet.add(s.company)
    })

    res.json({
      summary,
      stats: {
        totalSessions,
        roundsPracticed: roundsSet.size,
        companiesTried:  companiesSet.size,
      }
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch summary', error: error.message })
  }
})

// 3. GET / — all sessions
router.get('/', protect, async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select('-answers')
    res.json({ sessions })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch sessions', error: error.message })
  }
})

// GET /api/sessions/insights — AI Coach + weak areas from real data
router.get('/insights', protect, async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.userId, completed: true })
      .sort({ createdAt: -1 })

    if (sessions.length === 0) {
      return res.json({ recommendation: null, weakAreas: [], recentSessions: [] })
    }

    // ── Find lowest scoring company+round ──
    const scoreMap = {}
    sessions.forEach(s => {
      const key = `${s.company}|${s.companyName}|${s.round}|${s.roundName}`
      if (!scoreMap[key]) scoreMap[key] = { total: 0, count: 0, company: s.company, companyName: s.companyName, round: s.round, roundName: s.roundName }
      const pct = s.maxScore > 0 ? (s.totalScore / s.maxScore) * 100 : 0
      scoreMap[key].total += pct
      scoreMap[key].count += 1
    })

    let recommendation = null
    let lowestAvg = Infinity
    Object.values(scoreMap).forEach(entry => {
      const avg = entry.total / entry.count
      if (avg < lowestAvg) {
        lowestAvg = avg
        recommendation = {
          company:     entry.company,
          companyName: entry.companyName,
          round:       entry.round,
          roundName:   entry.roundName,
          avgScore:    Math.round(avg),
          sessionCount: entry.count,
        }
      }
    })

    // ── Aggregate weak areas from answer feedback ──
    const fullSessions = await Session.find({ userId: req.userId, completed: true })
      .select('answers')
      .sort({ createdAt: -1 })
      .limit(10)

    const areaCount = {}
    fullSessions.forEach(s => {
      s.answers?.forEach(a => {
        a.weakAreas?.forEach(w => {
          if (w && w.trim()) {
            const key = w.trim().toLowerCase()
            areaCount[key] = (areaCount[key] || 0) + 1
          }
        })
      })
    })

    const weakAreas = Object.entries(areaCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([area, count]) => ({ area, count }))

    // ── Recent sessions ──
    const recentSessions = sessions.slice(0, 5).map(s => ({
      id:          s._id,
      companyName: s.companyName,
      roundName:   s.roundName,
      totalScore:  s.totalScore,
      maxScore:    s.maxScore,
      createdAt:   s.createdAt,
    }))

    res.json({ recommendation, weakAreas, recentSessions })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch insights', error: error.message })
  }
})

// 4. GET /:id — single session — MUST be last
router.get('/:id', protect, async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.userId })
    if (!session) return res.status(404).json({ message: 'Session not found' })
    res.json({ session })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch session', error: error.message })
  }
})

module.exports = router