"use client";
import { useState } from "react";
import FileUpload from "@/components/FileUpload";
import FileList from "@/components/FileList";
import {
  LockClosedIcon,
  LockOpenIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [password, setPassword] = useState("");
  const [action, setAction] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = (newFiles) => {
    const uploaded = newFiles.map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      type: file.type,
      encrypted: file.name.endsWith('.enc'), // Auto-detect encrypted files
      file,
      blob: URL.createObjectURL(file),
    }));
    setFiles((prev) => [...prev, ...uploaded]);
  };

  const processFile = async (file, password, actionType) => {
    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file.file);
      formData.append("password", password);

      const endpoint =
        actionType === "encrypt" ? "/api/encrypt" : "/api/decrypt";
      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Processing failed");
      }

      const processedBlob = await response.blob();
      const newName =
        actionType === "encrypt"
          ? `${file.name}.enc`
          : file.name.replace(/\.enc$/, "");
      const newUrl = URL.createObjectURL(processedBlob);

      setFiles((prev) =>
        prev.map((f) =>
          f.id === file.id
            ? {
                ...f,
                encrypted: actionType === "encrypt",
                name: newName,
                blob: newUrl,
                file: new File([processedBlob], newName),
              }
            : f
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        Secure File Manager
      </h1>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-semibold mb-4">Upload Files</h2>
          <FileUpload
            onUpload={handleUpload}
            label="Drag & drop files or click to browse"
            disabled={loading}
          />
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">Your Files</h2>
          <FileList
            files={files}
            onAction={(file, actionType) => {
              setActiveFile(file);
              setAction(actionType);
            }}
            onDelete={(file) => {
              setFiles((prev) => prev.filter((f) => f.id !== file.id));
              URL.revokeObjectURL(file.blob);
            }}
            loading={loading}
          />
        </section>
      </div>

      {/* Password Modal */}
      {activeFile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-semibold">
              {action === "encrypt" ? "🔒 Encrypt File" : "🔓 Decrypt File"}
            </h3>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              autoFocus
            />

            {error && <p className="text-red-600 text-sm">{error}</p>}

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setActiveFile(null);
                  setPassword("");
                  setError("");
                }}
                className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await processFile(activeFile, password, action);
                    setActiveFile(null);
                    setPassword("");
                  } catch (err) {
                    console.error(err);
                  }
                }}
                disabled={!password || loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
              >
                {loading && <ArrowPathIcon className="w-4 h-4 animate-spin" />}
                {action === "encrypt" ? "Encrypt" : "Decrypt"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
