'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Paperclip, Settings, RotateCcw } from 'lucide-react'

interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
  model?: string
}

const MODELS = {
  'gemini-2.5-flash': {
    name: 'Gemini 2.5 Flash'
  },
  'gemini-2.0-flash': {
    name: 'Gemini 2.0 Flash'
  },
  'gemini-1.5-flash': {
    name: 'Gemini 1.5 Flash'
  }
}

const SUGGESTION_PROMPTS = [
  'Jelaskan cara kerja AI secara sederhana',
  'Buatkan resep masakan Indonesia yang mudah',
  'Tips produktivitas untuk bekerja dari rumah',
  'Ceritakan tentang sejarah Indonesia singkat',
  'Bagaimana cara belajar bahasa asing dengan efektif?',
  'Apa itu cryptocurrency dan blockchain?',
  'Tips menjaga kesehatan mental di era digital',
  'Jelaskan perbedaan antara Java dan JavaScript',
  'Bagaimana cara memulai bisnis online?',
  'Apa manfaat olahraga rutin untuk tubuh?',
  'Ceritakan tentang planet-planet di tata surya',
  'Tips menghemat pengeluaran bulanan',
  'Bagaimana cara memasak nasi yang pulen?',
  'Jelaskan konsep machine learning untuk pemula',
  'Apa saja skill yang dibutuhkan programmer?',
  'Tips menulis CV yang menarik',
  'Bagaimana cara mengatasi stress kerja?',
  'Ceritakan tentang budaya Jawa',
  'Apa itu cloud computing?',
  'Tips belajar matematika yang efektif',
  'Bagaimana cara membuat presentasi yang baik?',
  'Jelaskan tentang renewable energy',
  'Tips merawat tanaman hias di rumah',
  'Apa perbedaan frontend dan backend?',
  'Bagaimana cara mengatur waktu dengan baik?'
]

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [selectedModel, setSelectedModel] = useState<keyof typeof MODELS>('gemini-2.5-flash')
  const [userName, setUserName] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [currentSuggestions, setCurrentSuggestions] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const getGreeting = () => {
    const now = new Date()
    const hour = now.getHours()
    const name = userName || "Hai"
    
    if (hour >= 18 && hour < 24 || hour >= 0 && hour < 3) {
      return `Selamat Malam, ${name}`
    } else if (hour >= 3 && hour < 9) {
      return `Selamat Pagi, ${name}`
    } else if (hour >= 9 && hour < 14.5) {
      return `Selamat Siang, ${name}`
    } else if (hour >= 14.5 && hour < 18) {
      return `Selamat Sore, ${name}`
    }
    return `Selamat Malam, ${name}`
  }

  // Generate random suggestions
  const generateRandomSuggestions = () => {
    const shuffled = [...SUGGESTION_PROMPTS].sort(() => 0.5 - Math.random())
    setCurrentSuggestions(shuffled.slice(0, 5))
  }

  // Load userName from localStorage on component mount
  useEffect(() => {
    const savedName = localStorage.getItem('vynra-user-name')
    if (savedName) {
      setUserName(savedName)
    }
    generateRandomSuggestions()
  }, [])

  const saveUserName = (name: string) => {
    setUserName(name)
    localStorage.setItem('vynra-user-name', name)
    setShowSettings(false)
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input.trim(),
      role: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    
    // Reset textarea height after sending
    if (inputRef.current) {
      inputRef.current.style.height = '44px'
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            ...messages.map(msg => ({
              role: msg.role,
              content: msg.content
            })),
            { role: 'user', content: userMessage.content }
          ],
          model: selectedModel
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `API Error: ${response.status}`)
      }

      const data = await response.json()
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.message,
        role: 'assistant',
        timestamp: new Date(),
        model: data.model
      }

      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `Maaf, terjadi kesalahan: ${error instanceof Error ? error.message : 'Unknown error'}`,
        role: 'assistant',
        timestamp: new Date(),
        model: 'Error'
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([])
    generateRandomSuggestions() // Generate new suggestions when clearing chat
  }

  return (
    <div className="min-h-screen relative flex flex-col" style={{
      backgroundImage: 'url(/background.png)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat'
    }}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
      <div className="relative z-10 flex flex-col min-h-screen">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20 p-4 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h1 className="text-white text-xl font-semibold">Vynra AI</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value as keyof typeof MODELS)}
              className="glass-effect text-white text-sm px-3 py-2 rounded-lg border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              {Object.entries(MODELS).map(([key, model]) => (
                <option key={key} value={key} className="bg-gray-800 text-white">
                  {model.name}
                </option>
              ))}
            </select>
            
            <button
              onClick={clearChat}
              className="glass-effect p-2 rounded-lg hover:bg-white/20 transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-white" />
            </button>
            
            <button 
              onClick={() => setShowSettings(true)}
              className="glass-effect p-2 rounded-lg hover:bg-white/20 transition-colors"
            >
              <Settings className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-w-4xl mx-auto w-full pb-32">
        {messages.length === 0 ? (
          /* Welcome Screen */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <h2 className="text-4xl font-bold text-white mb-2">
                {getGreeting()}
              </h2>
              <p className="text-xl text-white/80 mb-8">
                Apa yang bisa saya bantu hari ini?
              </p>
              
              <div className="flex flex-wrap gap-3 justify-center max-w-2xl">
                {currentSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => setInput(suggestion)}
                    className="glass-effect px-4 py-2 rounded-full text-white/90 hover:text-white hover:bg-white/20 transition-all duration-200 text-sm border border-white/20"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        ) : (
          /* Chat Messages */
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] ${
                      message.role === 'user'
                        ? 'bg-white/10 backdrop-blur-md text-white rounded-2xl rounded-br-md border border-white/20'
                        : 'bg-white/10 backdrop-blur-md text-white rounded-2xl rounded-bl-md border border-white/20'
                    } p-4 shadow-lg`}
                  >
                    {message.role === 'assistant' && message.model && (
                      <div className="text-xs text-white/70 mb-2 font-medium">{message.model}</div>
                    )}
                    <div 
                      className="whitespace-pre-wrap leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: message.content
                          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                          .replace(/\*(.*?)\*/g, '<strong>$1</strong>')
                          .replace(/^---+$/gm, '')
                          .replace(/\n\n+/g, '\n\n')
                      }}
                    />
                    <div className="text-xs text-white/60 mt-3 text-right">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="bg-white/10 backdrop-blur-md rounded-2xl rounded-bl-md border border-white/20 p-4 shadow-lg">
                  <div className="text-xs text-white/70 mb-2 font-medium">{MODELS[selectedModel].name}</div>
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span className="text-white/60 text-sm">mengetik...</span>
                  </div>
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Input Area - Fixed at bottom */}
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/50 to-transparent backdrop-blur-sm">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 p-4 shadow-xl">
              <div className="flex items-center space-x-3">
                <button className="p-3 hover:bg-white/10 rounded-full transition-all duration-200 hover:scale-105">
                  <Paperclip className="w-5 h-5 text-white/70" />
                </button>
                
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ketik pesan Anda..."
                    className="w-full bg-transparent text-white placeholder-white/60 resize-none focus:outline-none text-[15px] leading-relaxed flex items-center"
                    rows={1}
                    style={{
                      height: '44px',
                      minHeight: '44px',
                      maxHeight: '120px',
                      overflowY: 'hidden',
                      paddingTop: '12px',
                      paddingBottom: '12px'
                    }}
                    onInput={(e) => {
                      const target = e.target as HTMLTextAreaElement
                      target.style.height = '44px'
                      if (target.scrollHeight > 44) {
                        target.style.height = Math.min(target.scrollHeight, 120) + 'px'
                        target.style.overflowY = 'auto'
                      } else {
                        target.style.overflowY = 'hidden'
                      }
                    }}
                  />
                </div>
                
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || isLoading}
                  className={`p-3 rounded-full transition-all duration-200 ${
                    input.trim() && !isLoading
                      ? 'bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 hover:scale-105 shadow-lg'
                      : 'bg-gray-500/50 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-5 h-5 text-white" />
                </button>
              </div>
              
              <div className="flex items-center justify-between mt-4 text-xs text-white/60">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span>{MODELS[selectedModel].name}</span>
                </div>
                <span>Enter untuk kirim • Shift+Enter untuk baris baru</span>
              </div>
            </div>
          </div>
        </div>

        {/* Settings Modal */}
        {showSettings && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 max-w-md w-full mx-4"
            >
              <h3 className="text-xl font-semibold text-white mb-4">Pengaturan</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-white/80 text-sm mb-2">Nama Anda</label>
                  <input
                    type="text"
                    placeholder="Masukkan nama Anda..."
                    defaultValue={userName}
                    className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        const target = e.target as HTMLInputElement
                        saveUserName(target.value)
                      }
                    }}
                  />
                  <p className="text-white/60 text-xs mt-2">
                    Nama akan ditampilkan di sapaan. Kosongkan untuk menggunakan &quot;Hai&quot;
                  </p>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 text-white/80 hover:text-white transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    const input = document.querySelector('input[type="text"]') as HTMLInputElement
                    saveUserName(input.value)
                  }}
                  className="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg text-white hover:bg-white/20 transition-colors"
                >
                  Simpan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </main>
      </div>
    </div>
  )
}
