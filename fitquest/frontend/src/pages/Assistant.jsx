/**
 * AI Fitness Assistant chat interface.
 */

import { useState, useRef, useEffect } from 'react'
import { api } from '../services/api'
import { useAsync } from '../components/useData'

const QUICK_PROMPTS = [
  'I only have 20 minutes today',
  'I want an easy workout',
  'I completed yesterday\'s workout easily',
  'I want to improve my stamina',
  'I want to lose weight',
]

export default function Assistant() {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: "Hi! I'm your Bharat Fitness coach 🤖. Ask me anything about your workouts, goals, or how to stay consistent. I'm here to help!",
    },
  ])
  const [input, setInput] = useState('')
  const ask = useAsync((q) => api.askAssistant(q))
  const boxRef = useRef(null)

  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight
  }, [messages])

  async function send(text) {
    const question = (text ?? input).trim()
    if (!question || ask.loading) return
    setMessages((m) => [...m, { role: 'user', text: question }])
    setInput('')
    try {
      const res = await ask.run(question)
      setMessages((m) => [...m, { role: 'bot', text: res.reply }])
    } catch (err) {
      setMessages((m) => [...m, { role: 'bot', text: `Sorry, I hit an error: ${err.message}` }])
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    send()
  }

  return (
    <div className="page">
      <h1>AI Fitness Assistant</h1>
      <p className="subtitle">Your personal coaching companion — ask me anything</p>

      <div className="card">
        <div className="chips" style={{ marginBottom: 16 }}>
          {QUICK_PROMPTS.map((p) => (
            <button key={p} className="chip" onClick={() => send(p)}>
              {p}
            </button>
          ))}
        </div>

        <div className="chat-box" ref={boxRef}>
          {messages.map((m, i) => (
            <div key={i} className={`chat-msg ${m.role}`}>
              {m.text}
            </div>
          ))}
          {ask.loading && <div className="chat-msg bot">Thinking…</div>}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your fitness coach…"
            style={{ flex: 1 }}
          />
          <button className="btn-primary" disabled={ask.loading} style={{ padding: '0 20px' }}>
            Send
          </button>
        </form>
      </div>
    </div>
  )
}
