import { app, BrowserWindow, dialog, ipcMain } from "electron";
import path from "node:path";
import fs from "node:fs/promises";

type InstallRequest = { projectId: string; gameVersion: string; loader: string; gameDirectory: string };
const configPath = () => path.join(app.getPath("userData"), "settings.json");

type LauncherSettings = { gameDirectory?: string; accountMode?: "offline" | "microsoft"; nickname?: string };\n\nasync function readSettings(): Promise<LauncherSettings> {
  try { return JSON.parse(await fs.readFile(configPath(), "utf8")); }
  catch { return {}; }
}

async function saveSettings(settings: { gameDirectory?: string }) {
  await fs.mkdir(app.getPath("userData"), { recursive: true });
  await fs.writeFile(configPath(), JSON.stringify(settings, null, 2), "utf8");
}

function registerIpc() {
  ipcMain.handle("shoop:get-game-directory", async () => (await readSettings()).gameDirectory ?? "");\n  ipcMain.handle("shoop:get-account", async () => {\n    const settings = await readSettings();\n    return settings.accountMode ? { mode: settings.accountMode, nickname: settings.nickname ?? "" } : null;\n  });\n  ipcMain.handle("shoop:save-account", async (_event, account: { mode: "offline" | "microsoft"; nickname?: string }) => {\n    if (!account || !["offline", "microsoft"].includes(account.mode)) throw new Error("Nieprawidłowy typ konta.");\n    if (account.mode === "offline" && !/^[A-Za-z0-9_]{3,16}$/.test(account.nickname ?? "")) throw new Error("Nazwa offline musi mieć 3–16 znaków: litery, cyfry lub podkreślenie.");\n    await saveSettings({ accountMode: account.mode, nickname: account.mode === "offline" ? account.nickname : "" });\n    return true;\n  });

  ipcMain.handle("shoop:choose-game-directory", async () => {
    const current = (await readSettings()).gameDirectory;
    const result = await dialog.showOpenDialog({
      title: "Wybierz folder Minecraft",
      properties: ["openDirectory", "createDirectory"],
      ...(current ? { defaultPath: current } : {})
    });
    if (result.canceled || !result.filePaths[0]) return "";
    const selected = result.filePaths[0];
    await saveSettings({ gameDirectory: selected });
    return selected;
  });

  ipcMain.handle("shoop:install-mod", async (_event, request: InstallRequest) => {
    if (!request || !/^[A-Za-z0-9]{8}$/.test(request.projectId)) throw new Error("Nieprawidłowy identyfikator moda.");
    if (!["fabric", "forge", "neoforge", "quilt"].includes(request.loader)) throw new Error("Nieobsługiwany loader.");
    if (!/^\d+\.\d+(\.\d+)?$/.test(request.gameVersion)) throw new Error("Nieprawidłowa wersja Minecrafta.");

    const saved = await readSettings();
    const directory = path.resolve(request.gameDirectory || "");
    if (!saved.gameDirectory || directory !== path.resolve(saved.gameDirectory)) {
      throw new Error("Najpierw wybierz folder gry w launcherze.");
    }

    const modsDirectory = path.join(directory, "mods");
    await fs.mkdir(modsDirectory, { recursive: true });
    const installed = new Set<string>();

    const installProject = async (projectId: string, depth = 0): Promise<string[]> => {
      if (depth > 8 || installed.has(projectId)) return [];
      installed.add(projectId);

      const versionsUrl = new URL(`https://api.modrinth.com/v2/project/${projectId}/version`);
      versionsUrl.searchParams.set("loaders", JSON.stringify([request.loader]));
      versionsUrl.searchParams.set("game_versions", JSON.stringify([request.gameVersion]));

      const versionsResponse = await fetch(versionsUrl, {
        headers: { "User-Agent": "kaielk09/ShoopLauncher/0.2.0" }
      });
      if (!versionsResponse.ok) throw new Error("Nie udało się pobrać zgodnej wersji moda z Modrinth.");

      const versions = await versionsResponse.json() as Array<{
        files?: Array<{ url: string; filename: string; primary?: boolean }>;
        dependencies?: Array<{ project_id?: string; dependency_type: string }>;
      }>;
      const version = versions[0];
      if (!version) throw new Error("Brak zgodnej wersji dla wybranego Minecrafta i loadera.");

      const files = version.files ?? [];
      const file = files.find(item => item.primary) ?? files[0];
      if (!file?.url) throw new Error("Modrinth nie udostępnia pliku do pobrania.");

      const downloadUrl = new URL(file.url);
      if (downloadUrl.protocol !== "https:" || downloadUrl.hostname !== "cdn.modrinth.com") {
        throw new Error("Nieprawidłowy adres pobierania.");
      }
      const download = await fetch(downloadUrl);
      if (!download.ok) throw new Error("Pobieranie moda nie powiodło się.");

      const bytes = Buffer.from(await download.arrayBuffer());
      if (bytes.length === 0 || bytes.length > 300 * 1024 * 1024) throw new Error("Plik moda ma nieprawidłowy rozmiar.");

      const safeName = path.basename(file.filename).replace(/[^a-zA-Z0-9._ -]/g, "_");
      if (!safeName.toLowerCase().endsWith(".jar")) throw new Error("Pobrany plik nie jest plikiem JAR.");
      await fs.writeFile(path.join(modsDirectory, safeName), bytes);

      const fileNames = [safeName];
      for (const dependency of version.dependencies ?? []) {
        if (dependency.dependency_type === "required" && dependency.project_id) {
          fileNames.push(...await installProject(dependency.project_id, depth + 1));
        }
      }
      return fileNames;
    };

    const fileNames = await installProject(request.projectId);
    return { fileName: fileNames.join(", "), path: modsDirectory };
  });
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 640,
    title: "Shoop Launcher",
    backgroundColor: "#09090d",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  if (!app.isPackaged) void window.loadURL("http://127.0.0.1:5173");
  else void window.loadFile(path.join(__dirname, "../dist/index.html"));
}

app.whenReady().then(() => {
  registerIpc();
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
