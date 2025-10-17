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

export async function GET() {
  const results = []

  for (const [key, modelConfig] of Object.entries(MODELS)) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelConfig.model}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': modelConfig.apiKey,
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: 'Hello, test message' }],
            role: 'user'
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 50,
          }
        }),
      })

      const responseText = await response.text()
      
      results.push({
        model: key,
        name: modelConfig.name,
        status: response.status,
        ok: response.ok,
        response: response.ok ? JSON.parse(responseText) : responseText,
        headers: Object.fromEntries(response.headers.entries())
      })
    } catch (error) {
      results.push({
        model: key,
        name: modelConfig.name,
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  }

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    results
  })
}
