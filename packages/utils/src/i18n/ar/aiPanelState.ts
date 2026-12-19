import type { OrvainMessages } from '../types';

/** The empty line of the AI panels, in Arabic. */
export const aiPanelState = {
  'general.aiPanelState.runEmptyTitle': 'لا تشغيل بعد',
  'general.aiPanelState.runEmptyText': 'اطلب شيئًا وسيظهر هنا خطوة بخطوة.',
  'general.aiPanelState.suggestionEmptyTitle': 'لا اقتراح الآن',
  'general.aiPanelState.suggestionEmptyText': 'عندما يستحق أمر ما العمل، يظهر هنا مع الأدلة.',
  'general.aiPanelState.voiceEmptyTitle': 'لا مكالمة بعد',
  'general.aiPanelState.voiceEmptyText': 'عندما تصل مكالمة، تتابعها هنا.',
  'general.aiPanelState.toolCallsEmptyTitle': 'لا استدعاءات أدوات بعد',
  'general.aiPanelState.toolCallsEmptyText': 'يظهر هنا كل استدعاء يجريه المساعد.',
  'general.aiPanelState.writingEmptyTitle': 'لم يُكتب شيء بعد',
  'general.aiPanelState.writingEmptyText': 'اطلب مسودة وستظهر هنا.',
  'general.aiPanelState.usageEmptyTitle': 'لا محادثة بعد',
  'general.aiPanelState.usageEmptyText': 'اختر نموذجًا واسأل؛ وتبقى التكلفة أمامك.',
} satisfies Partial<OrvainMessages>;
