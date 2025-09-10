// Mock AI Commands for bundling
export const executeCommand = async (command: string): Promise<string> => {
  // Mock command execution
  return `Command "${command}" executed successfully`;
};

export default { executeCommand };

