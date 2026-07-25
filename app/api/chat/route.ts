import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

// بيانات المنهج مقسمة بوضوح لفصل القانون عن الشرح
const physicsData = [
  {
    keywords: ["قانون أوم", "الجهد", "المقاومة", "شدة التيار", "فرق الجهد"],
    topic: "قانون أوم والدوائر المغلقة",
    formula: "V = I × R   |   V_battery = I × (R + r)",
    content: "ينص قانون أوم على أن شدة التيار المار في موصل يتناسب طردياً مع فرق الجهد بين طرفيه عند ثبوت درجة الحرارة. وفي الدوائر المغلقة، تتوزع القوة الدافعة الكهربية للبطارية على المقاومة الخارجية والمقاومة الداخلية."
  },
  {
    keywords: ["الحث", "فاراداي", "الفيض", "المولد", "الدينامو"],
    topic: "الحث الكهرومغناطيسي وقانون فاراداي",
    formula: "e = -N × (ΔΦm / Δt)",
    content: "ينص قانون فاراداي على أن القوة الدافعة الكهربية المستحثة في ملف تتناسب طردياً مع معدل تغيُر الفيض المغناطيسي الذي يقطع الملف مع الزمن، وتدل الاشارة السالبة طبقاً لقانون لينز على اتجاه التيار المستحث ليعاكس المسبب له."
  },
  {
    keywords: ["كيرشوف", "العقد", "المسار", "التحليل"],
    topic: "قواعد كيرشوف",
    formula: "ΣI_in = ΣI_out (قانون أول)   |   ΣV = 0 (قانون ثانٍ)",
    content: "القانون الأول لكيرشوف يتعلق بالعقد (حفظ الشحنة)، بينما القانون الثاني لكيرشوف يتعلق بالمسارات المغلقة (حفظ الطاقة) حيث يكون المجموع الجبري للجهود في أي مسار مغلق يساوي صفراً."
  }
];

async function getGeminiReply(message: string, context?: string, attachment?: { name?: string; type?: string; dataUrl?: string } | null) {
  if (!ai) return null;

  const prompt = `أنت مساعد ذكي عربي داخل منصة تعليمية. أجب على أي سؤال يطرحه المستخدم بدقة ووضوح، سواء كان في الفيزياء أو أي موضوع تعليمي أو عام. إذا كان السؤال متعلقًا بالفيزياء، قدم شرحًا مبسطًا مع القانون أو المعادلة والخطوات عندما تكون ضرورية. وإذا كان السؤال عامًا، أعطه إجابة واضحة ومختصرة ومفيدة.\n\nالسؤال: ${message}\n\n${context ? `سياق الدرس الحالي: ${context}` : "لا يوجد سياق مرفق"}\n\n${attachment ? `مرفق المستخدم: ${attachment.name || "ملف مرفق"} (${attachment.type || "نوع غير معروف"})` : "لا يوجد مرفق"}\n\nالتعليمات:\n- أجب بالعربية\n- استخدم لغة واضحة ومبسطة\n- إذا كان السؤال يحتاج إلى خطوات، قدمها خطوة بخطوة\n- إذا كان السؤال فيزيائيًا، اذكر القانون أو المعادلة عند الحاجة\n- إذا كان المرفق صورة أو مشهدًا، فحلل ما يظهر فيه وأوضح ما إذا كان فيه معلومة فيزيائية أو سؤال\n- لا تذكر أنك نموذج ذكاء اصطناعي\n`;

  try {
    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [{ text: prompt }];

    if (attachment?.dataUrl && attachment.type?.startsWith("image/")) {
      const match = attachment.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        parts.push({
          inlineData: {
            mimeType: match[1],
            data: match[2],
          },
        });
      }
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: "user", parts }],
    });

    return response.text || null;
  } catch (error) {
    console.error("Gemini Assistant Error:", error);
    return null;
  }
}

function getLocalPhysicsReply(message: string, context?: string) {
  const userQuery = message.toLowerCase();

  if (context && context.trim() !== "") {
    return `📖 **من محتوى الدرس الحالي المرفوع على المنصة:**\n\n` +
      `بناءً على الشرح الخاص بالدرس الحالي، إليك الملخص والتركيز على الجزئية المطلوبة:\n` +
      `> "${context.substring(0, 400)}..."\n\n` +
      `💡 **توجيه للمذاكرة:** ركز في التطبيق المباشر على القوانين الواردة في هذا الجزء، وإذا احتجت قانون معين أو توضيح لمسألة، اسألني فوراً!`;
  }

  const matchedTopic = physicsData.find((item) =>
    item.keywords.some((keyword) => userQuery.includes(keyword.toLowerCase()))
  );

  if (matchedTopic) {
    return `📚 **${matchedTopic.topic}**\n\n` +
      `🔹 **القانون الأساسي:**\n\`\`\`text\n${matchedTopic.formula}\n\`\`\`\n\n` +
      `📝 **الشرح والتفاصيل:**\n${matchedTopic.content}`;
  }

  return `أهلاً بك في منصة PhysX! أنا أقدر أساعدك في أي سؤال تريده، سواء كان في الفيزياء أو أي موضوع آخر. لو كان السؤال مرتبطًا بالمنهج، سأشرح لك الفكرة أو القانون أو حل المسألة خطوة بخطوة. ماذا تريد أن تسألني اليوم؟`;
}

export async function POST(req: Request) {
  try {
    const { message, context, attachment } = await req.json();

    if (!message && !attachment) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const geminiReply = await getGeminiReply(message, context, attachment);
    const reply = geminiReply || getLocalPhysicsReply(message, context);

    return NextResponse.json({ reply });
  } catch (error: unknown) {
    console.error("Assistant Error:", error);
    return NextResponse.json(
      { error: "حدث خطأ داخلي في النظام." },
      { status: 500 }
    );
  }
}