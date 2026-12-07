import { contextBridge, ipcRenderer } from "electron";

type InstallRequest = { projectId: string; gameVersion: string; loader: string; gameDirectory: string };\ntype AccountSettings = { mode: "offline" | "microsoft"; nickname?: string };

contextBridge.exposeInMainWorld("shoop", {
  getGameDirectory: (): Promise<string> => ipcRenderer.invoke("shoop:get-game-directory"),\n  getAccount: (): Promise<AccountSettings | null> => ipcRenderer.invoke("shoop:get-account"),\n  saveAccount: (account: AccountSettings): Promise<boolean> => ipcRenderer.invoke("shoop:save-account", account),
  chooseGameDirectory: (): Promise<string> => ipcRenderer.invoke("shoop:choose-game-directory"),
  installMod: (request: InstallRequest): Promise<{ fileName: string; path: string }> =>
    ipcRenderer.invoke("shoop:install-mod", request)
});
