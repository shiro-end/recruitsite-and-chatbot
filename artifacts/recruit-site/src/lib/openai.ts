import type { Message } from "@/pages/Chat";

export async function askOpenAI(
  roleName: string,
  userMessage: string,
  previousMessages: Message[]
): Promise<string> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  
  if (!apiKey) {
    return "APIキーが設定されていません。環境変数 VITE_OPENAI_API_KEY を設定してください。";
  }

  const systemPrompt = `あなたはデモ株式会社の${roleName}として働くOB/OGです。就職活動中の学生や転職希望者からの質問に、親切でリアルな体験談を交えながら日本語で答えてください。`;

  // Format history for OpenAI (limit to last 6 messages to save context/tokens)
  const history = previousMessages.slice(-6).map(m => ({
    role: m.role === 'ai' ? 'assistant' : 'user',
    content: m.content
  }));

  const apiMessages = [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: userMessage }
  ];

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini", // Fast and cost-effective model
        messages: apiMessages,
        temperature: 0.7,
        max_tokens: 500,
      })
    });

    if (!res.ok) {
      const err = await res.json();
      console.error("OpenAI Error:", err);
      return "すみません、エラーが発生しました。時間をおいて再度お試しください。";
    }

    const data = await res.json();
    return data.choices[0].message.content;
  } catch (e) {
    console.error("Fetch error:", e);
    return "すみません、通信エラーが発生しました。ネットワーク接続を確認してください。";
  }
}
