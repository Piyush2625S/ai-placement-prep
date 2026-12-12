const express = require('express')
const router = express.Router()
const protect = require('../middleware/auth')
const User = require('../models/User')

const ROLE_GUIDE = {
  SDE: {
    dsaDifficultyLimit: 'Hard',
    dsaTopics: 'algorithms and data structures only',
    technicalTopics: 'OOP, DBMS, OS, networks, and system design basics',
  },
  'SDE-2': {
    dsaDifficultyLimit: 'Hard',
    dsaTopics: 'algorithms and data structures only',
    technicalTopics: 'OOP, DBMS, OS, networks, system design basics, low-level design, and high-level design',
  },
  'Frontend Developer': {
    dsaDifficultyLimit: 'Medium',
    dsaTopics: 'arrays, strings, and hashing only',
    technicalTopics: 'JavaScript, React, HTML/CSS, browser internals, and web performance',
  },
  'Backend Developer': {
    dsaDifficultyLimit: 'Medium',
    dsaTopics: 'algorithms and data structures only',
    technicalTopics: 'REST APIs, databases and indexing, authentication, caching, concurrency, and system design basics',
  },
  'Full Stack Developer': {
    dsaDifficultyLimit: 'Medium',
    dsaTopics: 'algorithms and data structures only',
    technicalTopics: 'a mix of JavaScript, React, Node.js, APIs, and databases',
  },
  'Data Analyst': {
    dsaDifficultyLimit: 'Easy',
    dsaTopics: 'arrays, strings, and SQL-style logic; easy problems only, with no hard algorithms',
    technicalTopics: 'SQL, statistics, Excel, data cleaning, and visualization',
  },
  'Data Scientist': {
    dsaDifficultyLimit: 'Medium',
    dsaTopics: 'algorithms and data structures only',
    technicalTopics: 'Python, statistics, machine learning basics, pandas, and SQL',
  },
  'ML Engineer': {
    dsaDifficultyLimit: 'Medium',
    dsaTopics: 'algorithms and data structures only',
    technicalTopics: 'machine learning and deep learning fundamentals, model evaluation, deployment, and Python',
  },
  'DevOps Engineer': {
    dsaDifficultyLimit: 'Easy',
    dsaTopics: 'algorithms and data structures only',
    technicalTopics: 'Linux, networking, Docker, CI/CD, and cloud basics',
  },
  'Product Manager': {
    dsaDifficultyLimit: 'Hard',
    dsaTopics: 'logical and analytical problem solving only, with no coding',
    technicalTopics: 'product thinking and metrics',
  },
}

const TIER_DIFFICULTIES = {
  FAANG: ['Easy', 'Medium', 'Hard', 'Hard', 'Hard'],
  Service: ['Easy', 'Easy', 'Easy', 'Easy', 'Medium'],
  Product: ['Easy', 'Medium', 'Medium', 'Hard', 'Hard'],
  Startup: ['Easy', 'Medium', 'Medium', 'Hard', 'Hard'],
}

const DIFFICULTY_RANK = { Easy: 0, Medium: 1, Hard: 2 }

function getRoleName(user) {
  const role = user?.targetRole?.trim()
  return ROLE_GUIDE[role] ? role : 'SDE'
}

function formatDifficulties(difficulties) {
  return difficulties.map((difficulty, index) => `Question ${index + 1}: ${difficulty}`).join(', ')
}

// ── With JSON mode — for structured question generation ──
async function callAIJson(prompt) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-20b',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 800
    })
  })
  const data = await res.json()
  if (!res.ok) {
    console.error('Groq error:', JSON.stringify(data))
    throw new Error(`Groq API error: ${data.error?.message || 'unknown'}`)
  }
  return data.choices[0].message.content
}

// ── Without JSON mode — for feedback with code blocks ───
async function callAIText(prompt) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-20b',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 800,
    })
  })
  const data = await res.json()
  if (!res.ok) {
    console.error('Groq error:', JSON.stringify(data))
    throw new Error(`Groq API error: ${data.error?.message || 'unknown'}`)
  }
  return data.choices[0].message.content
}

function parseJSON(raw) {
  let cleaned = raw.replace(/```json|```/gi, '').trim()
  try { return JSON.parse(cleaned) } catch (_) {}
  const arrMatch = cleaned.match(/\[[\s\S]*\]/)
  if (arrMatch) { try { return JSON.parse(arrMatch[0]) } catch (_) {} }
  const objMatch = cleaned.match(/\{[\s\S]*\}/)
  if (objMatch) { try { return JSON.parse(objMatch[0]) } catch (_) {} }
  throw new Error('Could not parse JSON from AI response')
}

// ── Generate questions ───────────────────────────────────
router.post('/generate', protect, async (req, res) => {
  try {
    const { company, companyName, round, roundName } = req.body

    if (!company || !round) {
      return res.status(400).json({ message: 'Company and round are required' })
    }

    const user = await User.findById(req.userId).select('targetRole')
    const role = getRoleName(user)
    const roleGuide = ROLE_GUIDE[role]

    const COMPANY_TIERS = {
      google: 'FAANG', amazon: 'FAANG', microsoft: 'FAANG', meta: 'FAANG', apple: 'FAANG',
      flipkart: 'Product', uber: 'Product', razorpay: 'Product', phonepe: 'Product', paytm: 'Product',
      swiggy: 'Startup', zepto: 'Startup', cred: 'Startup', meesho: 'Startup', groww: 'Startup',
      tcs: 'Service', infosys: 'Service', wipro: 'Service', cognizant: 'Service', accenture: 'Service',
      startup: 'Startup', product: 'Product',
    }
    const tier = COMPANY_TIERS[company] || 'Product'
    const tierDifficulties = TIER_DIFFICULTIES[tier]
    const difficultyLimit = round.toLowerCase() === 'dsa' ? roleGuide.dsaDifficultyLimit : 'Hard'
    const difficulties = tierDifficulties.map(difficulty =>
      DIFFICULTY_RANK[difficulty] > DIFFICULTY_RANK[difficultyLimit] ? difficultyLimit : difficulty
    )
    const hrRoleRule = round.toLowerCase() === 'hr'
      ? `\nFor this HR round, tailor behavioural questions to the responsibilities of a ${role}.`
      : ''

    const prompt = `Generate 5 ${roundName} interview questions for ${companyName}.
The candidate is applying for the role of ${role}.
You must respond with ONLY a raw JSON array. No explanation, no markdown, no code blocks.
Start your response with [ and end with ].
Each item must have: id (number 1-5), question (string), difficulty (Easy or Medium or Hard), topic (string).

Round rules:
- DSA: ${roleGuide.dsaTopics}
- Technical: ${roleGuide.technicalTopics}
- Aptitude: quantitative and logical reasoning only
- HR: behavioural questions only${hrRoleRule}

Difficulty distribution for the ${tier} company tier — strictly follow this:
${formatDifficulties(difficulties)}

Each question difficulty field must exactly match the distribution above.

Example format:
[{"id":1,"question":"example question","difficulty":"Easy","topic":"Arrays"},{"id":2,"question":"example question","difficulty":"Hard","topic":"Trees"}]`

    const raw = await callAIJson(prompt)
    const parsed = parseJSON(raw)
    const questions = Array.isArray(parsed) ? parsed : parsed.questions

    if (!questions || !Array.isArray(questions)) {
      throw new Error('Invalid questions format from AI')
    }

    res.json({ questions })
  } catch (error) {
    console.error('Generate error:', error.message)
    res.status(500).json({ message: 'Failed to generate questions', error: error.message })
  }
})

// ── Evaluate answer ──────────────────────────────────────
router.post('/feedback', protect, async (req, res) => {
  try {
    const { question, userAnswer, company } = req.body

    if (!question || !userAnswer) {
      return res.status(400).json({ message: 'Question and answer are required' })
    }

    const user = await User.findById(req.userId).select('targetRole')
    const role = getRoleName(user)

    const prompt = `You are a strict interviewer at ${company} evaluating a candidate answer.
The candidate is applying for ${role}; judge the answer for that role.

Question: ${question}
Candidate Answer: ${userAnswer}

Respond with ONLY a JSON object. No explanation before or after.
Use this exact structure:
{
  "score": 7,
  "feedback": "direct feedback in 2-3 sentences",
  "idealAnswer": "complete model answer here. For code use: \`\`\`cpp\\ncode here\\n\`\`\`",
  "weakAreas": ["area1", "area2"]
}

Score 0-10. Be honest and direct.`

    const raw = await callAIText(prompt)

    // Extract JSON — handle cases where model adds text before/after
    let result
    const objMatch = raw.match(/\{[\s\S]*\}/)
    if (!objMatch) throw new Error('No JSON found in response')

    // The JSON contains code blocks with backticks — parse carefully
    try {
      result = JSON.parse(objMatch[0])
    } catch (_) {
      // If parse fails due to unescaped content, extract fields manually
      const scoreMatch    = objMatch[0].match(/"score"\s*:\s*(\d+)/)
      const feedbackMatch = objMatch[0].match(/"feedback"\s*:\s*"([^"]*)"/)

      if (!scoreMatch) throw new Error('Could not extract score from response')

      // Use the full raw idealAnswer section
      const idealMatch = raw.match(/"idealAnswer"\s*:\s*"([\s\S]*?)(?:"\s*,\s*"weakAreas"|"\s*\})/)
      const weakMatch  = raw.match(/"weakAreas"\s*:\s*\[([^\]]*)\]/)

      result = {
        score:       parseInt(scoreMatch[1]),
        feedback:    feedbackMatch?.[1] || 'See ideal answer for guidance.',
        idealAnswer: idealMatch?.[1]?.replace(/\\n/g, '\n').replace(/\\`/g, '`') || '',
        weakAreas:   weakMatch
          ? weakMatch[1].match(/"([^"]*)"/g)?.map(s => s.replace(/"/g, '')) || []
          : []
      }
    }

    res.json(result)
  } catch (error) {
    console.error('Feedback error:', error.message)
    res.status(500).json({ message: 'Failed to evaluate answer', error: error.message })
  }
})

// ── Resume analyzer ──────────────────────────────────────
router.post('/resume', protect, async (req, res) => {
  try {
    const { resume } = req.body
    if (!resume) return res.status(400).json({ message: 'Resume text is required' })

    const prompt = `You are an expert resume reviewer for tech placements in India.
Analyze this resume and return a JSON object with:
- score: integer 0-10
- summary: string, 2-3 sentence overall assessment
- strengths: array of 3-5 strings, what is done well
- improvements: array of 3-5 strings, specific problems
- actionItems: array of 3-5 strings, exact things to fix

Resume:
${resume}`

    const raw    = await callAIText(prompt)
    const result = parseJSON(raw)
    res.json(result)
  } catch (error) {
    console.error('Resume error:', error.message)
    res.status(500).json({ message: 'Failed to analyze resume', error: error.message })
  }
})

module.exports = router