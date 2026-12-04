export function useRefresher(task: () => Promise<unknown>): (event: CustomEvent) => Promise<void> {
  return async (event: CustomEvent) => {
    try {
      await task();
    } finally {
      (event.target as unknown as { complete: () => void }).complete();
    }
  };
}
