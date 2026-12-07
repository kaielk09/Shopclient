/// <reference types="vite/client" />

type ShoopInstallRequest = {
  projectId: string;
  gameVersion: string;
  loader: string;
  gameDirectory: string;
};

declare global {
  interface Window {
    shoop?: {
      getGameDirectory(): Promise<string>;
      chooseGameDirectory(): Promise<string>;
      installMod(request: ShoopInstallRequest): Promise<{ fileName: string; path: string }>;
    };
  }
}

export {};
