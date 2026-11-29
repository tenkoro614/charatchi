// save.json persistence (atomic, debounced) + media files, one folder per player.
import fs from "node:fs/promises";
import path from "node:path";
import { migrate } from "./sim.mjs";

const RENAME_RETRY = new Set(["EPERM", "EBUSY", "EACCES"]);

async function atomicWrite(file, data) {
  const tmp = `${file}.tmp`;
  await fs.writeFile(tmp, data);
  for (let attempt = 0; ; attempt++) {
    try {
      await fs.rename(tmp, file);
      return;
    } catch (error) {
      if (attempt >= 5 || !RENAME_RETRY.has(error.code)) throw error;
      await new Promise((r) => setTimeout(r, 40 * (attempt + 1)));
    }
  }
}

/** A store for one player's folder: save.json, memories/, forms/. */
export function createStore(dir, { log = console } = {}) {
  const saveFile = path.join(dir, "save.json");
  let timer = null;
  let pending = null;
  let writing = Promise.resolve();

  async function write(state) {
    await fs.mkdir(dir, { recursive: true });
    await atomicWrite(saveFile, JSON.stringify(state));
  }

  function queueWrite(state) {
    writing = writing.then(() => write(state)).catch((error) => log.error("save failed:", error));
    return writing;
  }

  return {
    dir,

    async load(realNow) {
      let text;
      try {
        text = await fs.readFile(saveFile, "utf8");
      } catch (error) {
        if (error.code === "ENOENT") return null;
        throw error;
      }
      let save;
      try {
        save = JSON.parse(text);
        if (!save || typeof save !== "object" || !save.pet) throw new Error("not a save");
      } catch {
        const broken = `${saveFile}.broken-${Date.now()}`;
        await fs.rename(saveFile, broken).catch(() => {});
        log.warn(`unreadable save moved to ${broken}; starting fresh`);
        return null;
      }
      const { state, migrated } = migrate(save, realNow);
      if (migrated) {
        await fs.copyFile(saveFile, `${saveFile}.v${save.version ?? 1}-backup`).catch(() => {});
        await write(state);
        log.info?.("migrated an older save to version 2");
      }
      return state;
    },

    /** Debounced save (150 ms), or immediate. */
    save(state, { immediate = false } = {}) {
      pending = state;
      if (timer) clearTimeout(timer);
      timer = null;
      if (immediate) {
        pending = null;
        return queueWrite(state);
      }
      timer = setTimeout(() => {
        timer = null;
        const s = pending;
        pending = null;
        if (s) queueWrite(s);
      }, 150);
      timer.unref?.();
      return Promise.resolve();
    },

    async flush() {
      if (timer) clearTimeout(timer);
      timer = null;
      if (pending) {
        const s = pending;
        pending = null;
        await queueWrite(s);
      }
      await writing;
    },

    async writeMemory(id, full, thumb) {
      const folder = path.join(dir, "memories");
      await fs.mkdir(folder, { recursive: true });
      await fs.writeFile(path.join(folder, `${id}.jpg`), full);
      await fs.writeFile(path.join(folder, `${id}_t.jpg`), thumb);
    },

    async readMemory(id) {
      return fs.readFile(path.join(dir, "memories", `${id}.jpg`));
    },

    async writeForm(formId, cells, sheet) {
      const folder = path.join(dir, "forms", String(formId));
      await fs.mkdir(folder, { recursive: true });
      for (const [cell, buffer] of Object.entries(cells)) {
        await fs.writeFile(path.join(folder, `${cell}.png`), buffer);
      }
      await fs.writeFile(path.join(folder, "sheet.png"), sheet);
    },

    async writeRoom(formId, jpeg) {
      const folder = path.join(dir, "forms", String(formId));
      await fs.mkdir(folder, { recursive: true });
      await fs.writeFile(path.join(folder, "room.jpg"), jpeg);
    },

    async readRoom(formId) {
      return fs.readFile(path.join(dir, "forms", String(formId), "room.jpg"));
    },

    async readFormCell(formId, cell) {
      return fs.readFile(path.join(dir, "forms", String(formId), `${cell}.png`));
    },

    /** Absolute path of a media file (relative path already validated by the caller). */
    mediaPath(rel) {
      return path.join(dir, rel);
    },

    async reset() {
      if (timer) clearTimeout(timer);
      timer = null;
      pending = null;
      await writing;
      await fs.rm(saveFile, { force: true });
      await fs.rm(path.join(dir, "memories"), { recursive: true, force: true });
      await fs.rm(path.join(dir, "forms"), { recursive: true, force: true });
    },
  };
}
