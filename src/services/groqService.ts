const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function getGroqChatResponse(message: string, systemPrompt?: string) {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;

    if (!apiKey) {
        console.error('Groq API Key missing');
        return "I'm sorry, I'm currently disconnected from my AI matrix. (Missing API Key)";
    }

    try {
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt || 'You are TRACE AI, a helpful assistant for the TRACE platform. TRACE is a verified technical gravity engine that proves technical impact via GitHub provenance. Be concise, technical, and helpful.'
                    },
                    {
                        role: 'user',
                        content: message
                    }
                ],
                temperature: 0.7,
                max_tokens: 500
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Groq API error');
        }

        const data = await response.json();
        return data.choices[0]?.message?.content || "I encountered a glitch in the data stream.";
    } catch (error) {
        console.error('Groq Chat Error:', error);
        return "System error: Unable to process transmission via Groq network.";
    }
}
