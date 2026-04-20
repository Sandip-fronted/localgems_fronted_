import { useState } from 'react'
// import { TALENTS } from '../data/talents'

export default function MessagesPage({ chatMessages, setChatMessages, activeChatTalent, setActiveChatTalent }) {
  const [msgDraft, setMsgDraft] = useState('')

  const sendMsg = () => {
    if (!msgDraft.trim() || !activeChatTalent) return
    const key = activeChatTalent.id
    const prev = chatMessages[key] || []
    const newMsgs = [...prev, {
      from: 'You',
      text: msgDraft,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }]
    setChatMessages({ ...chatMessages, [key]: newMsgs })
    setMsgDraft('')

    // Simulated reply
    setTimeout(() => {
      const replies = [
        'Thanks for reaching out! I\'d love to discuss further.',
        'Great! Can you share more details about the event?',
        'I\'m available. Let\'s schedule a call to discuss!',
        'That sounds wonderful! What\'s your budget?',
        'Sure! When are you thinking of having this event?',
      ]
      const reply = replies[Math.floor(Math.random() * replies.length)]
      setChatMessages(prev => ({
        ...prev,
        [key]: [...(prev[key] || []), {
          from: activeChatTalent.name,
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          avatar: activeChatTalent.avatar,
        }],
      }))
    }, 1200)
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '44px 32px' }}>
      <p className="section-label">INBOX</p>
      <h1 className="display" style={{ fontSize: 34, fontWeight: 900, marginBottom: 24 }}>Messages</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20, height: 520 }}>

        {/* Sidebar */}
        <div style={{ background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 12px rgba(44,26,14,0.07)' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #E8D9C8', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, color: '#7A4020' }}>
            Conversations
          </div>
          <div style={{ overflowY: 'auto' }}>
            {TALENTS.slice(0, 6).map(t => {
              const msgs = chatMessages[t.id] || []
              const last = msgs.length > 0 ? msgs[msgs.length - 1] : null
              const isActive = activeChatTalent?.id === t.id
              const hasUnread = msgs.length > 0 && last?.from !== 'You'
              return (
                <div
                  key={t.id}
                  onClick={() => setActiveChatTalent(t)}
                  style={{ padding: '12px 16px', cursor: 'pointer', background: isActive ? '#F2E8DB' : 'white', borderLeft: isActive ? '3px solid #C4622D' : '3px solid transparent', transition: 'all 0.15s' }}
                >
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                      <div style={{ width: 38, height: 38, borderRadius: '50%', background: `linear-gradient(135deg, ${t.color}, #F2E8DB)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                        {t.avatar}
                      </div>
                      {hasUnread && !isActive && (
                        <div style={{ position: 'absolute', top: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: '#C4622D', border: '2px solid white' }} />
                      )}
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: '#2C1A0E' }}>{t.name}</div>
                      <div style={{ fontSize: 11, color: '#7A4020', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {last ? last.text : 'Tap to start a conversation'}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Chat area */}
        <div style={{ background: 'white', borderRadius: 16, display: 'flex', flexDirection: 'column', boxShadow: '0 2px 12px rgba(44,26,14,0.07)', overflow: 'hidden' }}>
          {activeChatTalent ? (
            <>
              {/* Chat header */}
              <div style={{ padding: '14px 20px', borderBottom: '1px solid #E8D9C8', display: 'flex', gap: 12, alignItems: 'center', background: '#FDF6EE' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: `linear-gradient(135deg, ${activeChatTalent.color}, #F2E8DB)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                  {activeChatTalent.avatar}
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>{activeChatTalent.name}</div>
                  <div style={{ fontSize: 12, color: '#7A4020' }}>{activeChatTalent.skill} · {activeChatTalent.location}</div>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#28a745' }} />
                  <span style={{ fontSize: 11, color: '#28a745', fontWeight: 700 }}>Online</span>
                </div>
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {(chatMessages[activeChatTalent.id] || [{
                  from: activeChatTalent.name,
                  text: `Hi! I'm ${activeChatTalent.name}, ${activeChatTalent.skill}. How can I help you?`,
                  time: 'Now',
                  avatar: activeChatTalent.avatar,
                }]).map((m, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: m.from === 'You' ? 'flex-end' : 'flex-start' }}>
                    <div style={{ background: m.from === 'You' ? '#C4622D' : '#F2E8DB', color: m.from === 'You' ? 'white' : '#2C1A0E', padding: '10px 16px', borderRadius: m.from === 'You' ? '18px 18px 4px 18px' : '18px 18px 18px 4px', maxWidth: '72%', fontSize: 14, lineHeight: 1.55 }}>
                      <p>{m.text}</p>
                      <p style={{ fontSize: 10, opacity: 0.55, marginTop: 4, textAlign: 'right' }}>{m.time}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input */}
              <div style={{ padding: '12px 16px', borderTop: '1px solid #E8D9C8', display: 'flex', gap: 10 }}>
                <input
                  placeholder={`Message ${activeChatTalent.name}...`}
                  value={msgDraft}
                  onChange={e => setMsgDraft(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') sendMsg() }}
                />
                <button className="btn-primary" onClick={sendMsg} style={{ flexShrink: 0 }}>Send</button>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#7A4020' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>💬</div>
              <p className="display" style={{ fontSize: 18 }}>Select a conversation</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>Choose a talent from the left to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
