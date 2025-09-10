// Mock AI Service for bundling
export const aiService = {
  getCurrentModelId: () => 'default-model',
  sendMessage: async (request: any) => ({
    message: {
      id: `msg_${Date.now()}`,
      content: 'Mock response',
      role: 'assistant' as const,
      timestamp: new Date(),
      modelId: 'default-model',
    }
  }),
};

export default aiService;

