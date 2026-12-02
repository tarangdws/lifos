import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { aiService } from './ai.service.js';

function createModeHandler(mode) {
  return asyncHandler(async (req, res) => {
    const data = await aiService.runMode(req.user._id, mode, req.body.prompt, req.body.tone);
    return ApiResponse.send(res, 200, 'AI response generated', data);
  });
}

export const aiController = {
  chat: createModeHandler('chat'),
  emailDraft: createModeHandler('email'),
  summarize: createModeHandler('summarize'),
  grammar: createModeHandler('grammar'),
  notesToActions: createModeHandler('notes_to_actions'),
  taskPlan: createModeHandler('task_plan'),
  usage: asyncHandler(async (req, res) => {
    const data = await aiService.getUsage(req.user._id);
    return ApiResponse.send(res, 200, 'AI usage fetched', data);
  }),
};
