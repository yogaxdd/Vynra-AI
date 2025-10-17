import { NextRequest, NextResponse } from 'next/server'

const MODELS = {
  'gemini-2.5-flash': {
    name: 'Gemini 2.5 Flash',
    apiKey: 'AIzaSyAH1F1SneQP73HOCP1bQa4RuPrEbIa_da8',
    model: 'gemini-2.5-flash'
  },
  'gemini-2.0-flash': {
    name: 'Gemini 2.0 Flash',
    apiKey: 'AIzaSyAH1F1SneQP73HOCP1bQa4RuPrEbIa_da8',
    model: 'gemini-2.0-flash'
  },
  'gemini-1.5-flash': {
    name: 'Gemini 1.5 Flash',
    apiKey: 'AIzaSyAH1F1SneQP73HOCP1bQa4RuPrEbIa_da8',
    model: 'gemini-1.5-flash'
  }
}

export async function POST(request: NextRequest) {
  try {
    const { messages, model: selectedModel } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      )
    }

    const modelConfig = MODELS[selectedModel as keyof typeof MODELS]
    if (!modelConfig) {
      return NextResponse.json(
        { error: 'Invalid model selected' },
        { status: 400 }
      )
    }

    // Add personality context for identity questions
    const systemContext = `Kamu adalah Vynra AI, asisten AI yang siap membantu. Jika ditanya siapa kamu, jawab: "Saya adalah Vynra AI yang siap membantu kamu". Jika ditanya siapa yang menciptakan kamu, jawab: "Saya diciptakan oleh @yogakokxd kamu bisa cari dia di instagram".`
    
    // Convert messages to Gemini format
    const geminiContents = [
      { parts: [{ text: systemContext }], role: 'user' },
      { parts: [{ text: 'Understood' }], role: 'model' },
      ...messages.map(msg => ({
        parts: [{ text: msg.content }],
        role: msg.role === 'assistant' ? 'model' : 'user'
      }))
    ]

    console.log('Making Gemini API request with:', {
      model: modelConfig.model,
      apiKey: modelConfig.apiKey.substring(0, 10) + '...',
      messagesCount: messages.length
    })

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelConfig.model}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-goog-api-key': modelConfig.apiKey,
      },
      body: JSON.stringify({
        contents: geminiContents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000,
        }
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Gemini API Error:', response.status, errorText)
      
      if (response.status === 401 || response.status === 403) {
        return NextResponse.json({
          message: `Maaf, terjadi masalah autentikasi dengan ${modelConfig.name}. Silakan periksa konfigurasi API key.`,
          model: 'Error - Authentication Failed',
          error: true
        })
      }
      
      return NextResponse.json(
        { error: `API Error: ${response.status} - ${errorText}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      return NextResponse.json(
        { error: 'Invalid response from Gemini API' },
        { status: 500 }
      )
    }

    const responseText = data.candidates[0].content.parts[0].text

    return NextResponse.json({
      message: responseText,
      model: modelConfig.name,
      usage: data.usageMetadata
    })

  } catch (error) {
    console.error('Chat API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
