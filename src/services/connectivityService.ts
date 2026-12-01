function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const connectivityService = {
  async checkConnection(simulateOffline: boolean): Promise<{ online: boolean }> {
    await delay(350);
    return { online: !simulateOffline };
  },
};
