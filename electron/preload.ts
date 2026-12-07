import { contextBridge, ipcRenderer } from "electron";
type InstallRequest = { projectId: string; gameVersion: string; loader: string; gameDirectory: string };
type AccountSettings = { mode: "offline" | "microsoft"; nickname?: string };
contextBridge.exposeInMainWorld("shoop", {
  getGameDirectory: (): Promise<string> => ipcRenderer.invoke("shoop:get-game-directory"),
  getAccount: (): Promise<AccountSettings | null> => ipcRenderer.invoke("shoop:get-account"),
  saveAccount: (account: AccountSettings): Promise<boolean> => ipcRenderer.invoke("shoop:save-account", account),
  chooseGameDirectory: (): Promise<string> => ipcRenderer.invoke("shoop:choose-game-directory"),
  installMod: (request: InstallRequest): Promise<{ fileName: string; path: string }> => ipcRenderer.invoke("shoop:install-mod", request)
});
