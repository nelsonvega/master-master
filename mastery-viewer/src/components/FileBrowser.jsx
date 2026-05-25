import { useState, useEffect } from "react";
import { api } from "../api.js";
import MarkdownView from "./MarkdownView.jsx";

export default function FileBrowser({ root, name, tree }) {
  const [openDirs, setOpenDirs] = useState(() => new Set(["00-orientation", "01-knowledge-components", "09-resources"]));
  const [activePath, setActivePath] = useState(null);
  const [fileContent, setFileContent] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!activePath) {
      setFileContent(null);
      return;
    }
    let alive = true;
    setLoading(true);
    api.getFile(root, name, activePath)
      .then((d) => alive && setFileContent(d))
      .catch((e) => alive && setFileContent({ error: e.message }))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [root, name, activePath]);

  const toggleDir = (p) => {
    setOpenDirs((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  };

  return (
    <div className="file-browser">
      <div className="file-tree">
        {tree.map((node) => renderNode(node, 0, openDirs, toggleDir, activePath, setActivePath))}
      </div>
      <div className="file-content">
        {!activePath && (
          <div className="empty-state pad">
            <p>Select a file from the tree to view it.</p>
          </div>
        )}
        {loading && <div className="loading">Loading file…</div>}
        {fileContent?.error && (
          <div className="error-banner">⚠ {fileContent.error}</div>
        )}
        {fileContent && !fileContent.error && (
          <FileContent file={fileContent} />
        )}
      </div>
    </div>
  );
}

function renderNode(node, depth, openDirs, toggleDir, activePath, setActivePath) {
  const padding = { paddingLeft: depth * 14 + 6 };
  if (node.type === "dir") {
    const isOpen = openDirs.has(node.path);
    return (
      <div key={node.path} className="tree-dir">
        <button
          className="tree-node tree-dir-button"
          style={padding}
          onClick={() => toggleDir(node.path)}
        >
          <span className="tree-arrow">{isOpen ? "▾" : "▸"}</span>
          <span className="tree-icon">📁</span>
          <span className="tree-name">{node.name}</span>
        </button>
        {isOpen && node.children.map((c) => renderNode(c, depth + 1, openDirs, toggleDir, activePath, setActivePath))}
      </div>
    );
  }
  const isActive = activePath === node.path;
  return (
    <button
      key={node.path}
      className={`tree-node tree-file ${isActive ? "active" : ""}`}
      style={padding}
      onClick={() => setActivePath(node.path)}
    >
      <span className="tree-arrow">&nbsp;</span>
      <span className="tree-icon">{iconForFile(node.name)}</span>
      <span className="tree-name">{node.name}</span>
    </button>
  );
}

function iconForFile(name) {
  if (name.endsWith(".md")) return "📄";
  if (name.endsWith(".yaml") || name.endsWith(".yml")) return "⚙";
  if (name.endsWith(".json")) return "{}";
  return "📄";
}

function FileContent({ file }) {
  const ext = (file.ext || "").toLowerCase();
  if (ext === "md") {
    return (
      <article className="md-article">
        <div className="md-path"><code>{file.path}</code></div>
        <MarkdownView source={file.content} />
      </article>
    );
  }
  return (
    <article className="raw-article">
      <div className="md-path"><code>{file.path}</code></div>
      <pre className="raw-pre">{file.content}</pre>
    </article>
  );
}
