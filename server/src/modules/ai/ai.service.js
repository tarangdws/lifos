import { ApiError } from '../../utils/ApiError.js';
import { getUserPlanLimits } from '../subscriptions/entitlements.js';
import { generateCompletion } from './aiProvider.js';
import { AiUsage } from './aiUsage.model.js';

const SYSTEM_PROMPTS = {
  chat: 'You are LIFOS AI, a concise, practical personal productivity and life management assistant.',
  email: 'You are an expert executive assistant. Draft a clear, polite, well-structured email based on the user request.',
  summarize: 'Summarize the following text into concise bullet points highlighting key facts and takeaways.',
  grammar: 'Correct grammar, spelling, and clarity while preserving the original meaning and tone. Return the corrected text followed by brief notes if helpful.',
  notes_to_actions: 'Convert the provided notes into a prioritized, actionable checklist of tasks with clear next steps.',
  task_plan: 'Create a realistic step-by-step execution plan with time estimates for the user goal.',
};

async function checkAndIncrementQuota(userId) {
  const dateKey = new Date().toISOString().slice(0, 10);
  const { plan, limits } = await getUserPlanLimits(userId);

  const usage = await AiUsage.findOneAndUpdate(
    { userId, dateKey },
    { $setOnInsert: { requestsCount: 0, tokensUsed: 0 } },
    { new: true, upsert: true }
  );

  if (usage.requestsCount >= limits.aiDailyRequests) {
    throw new ApiError(
      429,
      `Daily AI limit (${limits.aiDailyRequests} requests) reached on ${plan} plan.`,
      'AI_QUOTA_EXCEEDED'
    );
  }

  return { usage, limits, plan };
}

export const aiService = {
  async runMode(userId, mode, prompt, tone) {
    const { usage, limits, plan } = await checkAndIncrementQuota(userId);
    const systemPrompt = SYSTEM_PROMPTS[mode] || SYSTEM_PROMPTS.chat;
    const finalPrompt = tone ? `Tone: ${tone}\n\n${prompt}` : prompt;

    const result = await generateCompletion({ systemPrompt, userPrompt: finalPrompt });

    usage.requestsCount += 1;
    usage.tokensUsed += result.tokens || 0;
    await usage.save();

    return {
      reply: result.text,
      provider: result.provider,
      usage: {
        requestsCount: usage.requestsCount,
        dailyLimit: limits.aiDailyRequests,
        plan,
      },
    };
  },

  async getUsage(userId) {
    const dateKey = new Date().toISOString().slice(0, 10);
    const { plan, limits } = await getUserPlanLimits(userId);
    const usage = await AiUsage.findOne({ userId, dateKey }).lean();

    return {
      dateKey,
      plan,
      requestsCount: usage?.requestsCount || 0,
      tokensUsed: usage?.tokensUsed || 0,
      dailyLimit: limits.aiDailyRequests,
    };
  },
};
