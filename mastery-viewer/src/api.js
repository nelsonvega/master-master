// Thin fetch wrapper for /api/*. Throws on non-2xx with the server's
// error detail.

async function jsonOrThrow(res) {
  if (!res.ok) {
    let body = null;
    try { body = await res.json(); } catch {}
    const err = new Error(
      `${res.status} ${res.statusText}${body?.error ? ` — ${body.error}` : ""}`
    );
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return res.json();
}

const qs = (obj) =>
  Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

export const api = {
  async getConfig() {
    return jsonOrThrow(await fetch("/api/config"));
  },
  async addRoot(rootPath, label) {
    return jsonOrThrow(
      await fetch("/api/roots", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path: rootPath, label }),
      })
    );
  },
  async updateRootLabel(rootPath, label) {
    return jsonOrThrow(
      await fetch("/api/roots", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path: rootPath, label }),
      })
    );
  },
  async removeRoot(rootPath) {
    return jsonOrThrow(
      await fetch("/api/roots", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path: rootPath }),
      })
    );
  },
  async listProfiles() {
    return jsonOrThrow(await fetch("/api/profiles"));
  },
  async getProfile(rootPath, name) {
    return jsonOrThrow(
      await fetch(`/api/profile?${qs({ root: rootPath, name })}`)
    );
  },
  async getFile(rootPath, name, filePath) {
    return jsonOrThrow(
      await fetch(`/api/profile/file?${qs({ root: rootPath, name, path: filePath })}`)
    );
  },
  async getGeneratorInfo() {
    return jsonOrThrow(await fetch("/api/generator/info"));
  },
  async getEnvironment() {
    return jsonOrThrow(await fetch("/api/environment"));
  },
  async createProfile(payload) {
    return jsonOrThrow(
      await fetch("/api/profile/create", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      })
    );
  },
  async regenerateProfile(payload) {
    return jsonOrThrow(
      await fetch("/api/profile/regenerate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      })
    );
  },
  async updateSources(rootPath, name, content) {
    return jsonOrThrow(
      await fetch("/api/profile/sources", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ root: rootPath, name, content }),
      })
    );
  },
};
