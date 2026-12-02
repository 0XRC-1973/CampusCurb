import { API_BASE_URL } from '../config';
import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Bot } from 'lucide-react';

const QUICK_PROMPTS = [
  'Kya main aaj class bunk maar sakta hoon?',
  'Mere marks kam hain, study tips do',
  'App ka tech stack batao',
  'QR location attendance kaise chalta hai?'
];

export default function CampusChatbot({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: `Namaste ${user?.name?.split(' ')[0] || 'Student'}! 👋 Main **CampusCurb AI** hoon.\nMujhe tumhari live attendance, marks, aur is poore app ki technical knowledge hai. Batao kaise help karun?`
    }
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  async function sendMessage(textToSend) {
    const clean = (textToSend ?? input).trim();
    if (!clean || sending) return;

    const userMsg = { id: Date.now(), sender: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    const token = localStorage.getItem('campuscurb_token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/chatbot/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ message: clean })
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: data.success ? data.reply : 'Sorry, abhi response generate nahi ho paaya.'
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'bot', text: 'Backend server se connection nahi ho paaya.' }
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {/* Floating Chat Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        title="Ask CampusCurb AI"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 60,
          background: 'linear-gradient(135deg, #10b981, #06b6d4)',
          color: '#030712',
          border: 'none',
          borderRadius: '999px',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontWeight: 800,
          fontSize: '13.5px',
          boxShadow: '0 10px 30px rgba(16, 185, 129, 0.45)',
          cursor: 'pointer'
        }}
      >
        {isOpen ? <X size={20} /> : <MessageSquare size={20} />}
        <span>{isOpen ? 'Close AI' : 'Ask CampusCurb AI'}</span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '84px',
            right: '24px',
            width: '370px',
            maxWidth: 'calc(100vw - 32px)',
            height: '510px',
            maxHeight: 'calc(100vh - 110px)',
            zIndex: 60,
            background: 'rgba(10, 15, 29, 0.92)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            borderRadius: '24px',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.7)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '16px 18px',
              background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.2), rgba(6, 182, 212, 0.12))',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #10b981, #06b6d4)',
                  color: '#030712',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Bot size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '14px', color: '#fff', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  CampusCurb AI <Sparkles size={13} color="#34d399" />
                </div>
                <div style={{ fontSize: '11px', color: '#34d399' }}>● Online · App & Study Expert</div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  padding: '10px 14px',
                  borderRadius: m.sender === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  background:
                    m.sender === 'user'
                      ? 'linear-gradient(135deg, #10b981, #059669)'
                      : 'rgba(255, 255, 255, 0.07)',
                  border: m.sender === 'user' ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
                  color: m.sender === 'user' ? '#030712' : '#f1f5f9',
                  fontSize: '12.5px',
                  fontWeight: m.sender === 'user' ? 600 : 400,
                  lineHeight: 1.5,
                  whiteSpace: 'pre-line'
                }}
              >
                {m.text.replace(/\*\*/g, '')}
              </div>
            ))}
            {sending && (
              <div style={{ fontSize: '11.5px', color: '#94a3b8', fontStyle: 'italic' }}>
                CampusCurb AI soch raha hai...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div
            style={{
              padding: '8px 12px',
              display: 'flex',
              gap: '6px',
              overflowX: 'auto',
              borderTop: '1px solid rgba(255, 255, 255, 0.06)'
            }}
          >
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                onClick={() => sendMessage(qp)}
                style={{
                  whiteSpace: 'nowrap',
                  fontSize: '11px',
                  padding: '5px 10px',
                  borderRadius: '999px',
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  color: '#6ee7b7',
                  cursor: 'pointer'
                }}
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            style={{
              padding: '12px',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              gap: '8px',
              background: 'rgba(5, 8, 15, 0.6)'
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Apna sawaal poochhein..."
              style={{
                flex: 1,
                padding: '9px 12px',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#fff',
                fontSize: '12.5px',
                outline: 'none'
              }}
            />
            <button
              type="submit"
              disabled={sending}
              style={{
                padding: '9px 13px',
                borderRadius: '12px',
                background: '#10b981',
                color: '#030712',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}