/// <reference types="vite/client" />
type ShoopAccountSettings = { mode: "offline" | "microsoft"; nickname?: string };
type ShoopInstallRequest = { projectId: string; gameVersion: string; loader: string; gameDirectory: string };
declare global {
  interface Window {
    shoop?: {
      getGameDirectory(): Promise<string>;
      getAccount(): Promise<ShoopAccountSettings | null>;
      saveAccount(account: ShoopAccountSettings): Promise<boolean>;
      chooseGameDirectory(): Promise<string>;
      installMod(request: ShoopInstallRequest): Promise<{ fileName: string; path: string }>;
    };
  }
}
export {};
