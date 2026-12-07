import { contextBridge, ipcRenderer } from "electron";

type InstallRequest = { projectId: string; gameVersion: string; loader: string; gameDirectory: string };

contextBridge.exposeInMainWorld("shoop", {
  getGameDirectory: (): Promise<string> => ipcRenderer.invoke("shoop:get-game-directory"),
  chooseGameDirectory: (): Promise<string> => ipcRenderer.invoke("shoop:choose-game-directory"),
  installMod: (request: InstallRequest): Promise<{ fileName: string; path: string }> =>
    ipcRenderer.invoke("shoop:install-mod", request)
});
