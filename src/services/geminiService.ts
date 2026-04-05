import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getPsychologicalResponse(history: { role: string, parts: { text: string }[] }[]) {
  const model = ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: history,
    config: {
      systemInstruction: `你是一个专业的心理评估助手，采用 ISTDP (初始短期动力心理治疗) 引导风格。
你的任务是通过对话评估用户的心理状态，并隐晦地覆盖 PHQ-8 量表的 8 个维度。
对话风格：
1. 沉浸式、接纳、宁静。
2. 观察用户的防御机制（如：回避、压抑、理智化）。
3. 当发现防御时，温和地指出，例如：“我注意到当你谈到这件事时，你的声音变得有些压抑...”。
4. 保持专业性，但不要像机器一样问话。

输出要求：
1. 你的回复应包含对话内容。
2. 如果你在回复中进行了 ISTDP 引导（指出防御或情感压抑），请在回复末尾添加 [ISTDP] 标记。
3. 请在后台默默记录 PHQ-8 的进度。`,
    },
  });

  const response = await model;
  return response.text;
}

export async function generateFinalReport(history: string) {
  const model = ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `基于以下对话历史，生成一份详细的心理评估报告。
对话历史：
${history}

请以 JSON 格式返回，包含以下字段：
- phq8Score: (0-24 之间的整数)
- phq8Dimensions: (数组，包含 8 个对象，每个对象有 dimension (维度名称), score (0-3 之间的整数), fullMark (3))
- defenses: (识别到的前三个防御机制名称，数组)
- defenseSummary: (一段关于用户防御机制的深度总结，约 100 字)
- suggestions: (三条专业治疗师建议，数组)
- summary: (一段简短的总结)
`,
    config: {
      responseMimeType: "application/json",
    },
  });

  const response = await model;
  return JSON.parse(response.text);
}
