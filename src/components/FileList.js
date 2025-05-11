import {
  LockClosedIcon,
  LockOpenIcon,
  TrashIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/24/outline";

export default function FileList({ files, onAction, onDelete, loading }) {
  return (
    <div className="space-y-3">
      {files.map((file) => (
        <div
          key={file.id}
          className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div
              className={`p-2 rounded ${
                file.encrypted ? "bg-red-100" : "bg-green-100"
              }`}
            >
              {file.encrypted ? (
                <LockClosedIcon className="w-5 h-5 text-red-600" />
              ) : (
                <LockOpenIcon className="w-5 h-5 text-green-600" />
              )}
            </div>

            <div className="min-w-0">
              <p className="font-medium truncate">{file.name}</p>
              <p className="text-sm text-gray-500">
                {(file.size / 1024).toFixed(1)} KB ·{" "}
                {file.encrypted ? "Encrypted" : "Unencrypted"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() =>
                onAction(file, file.encrypted ? "decrypt" : "encrypt")
              }
              disabled={
                loading || (file.encrypted && !file.name.endsWith(".enc"))
              }
              className={`p-2 text-gray-600 rounded-lg hover:bg-gray-50 disabled:opacity-50 ${
                file.encrypted ? "hover:text-green-600" : "hover:text-blue-600"
              }`}
            >
              {file.encrypted ? "Decrypt" : "Encrypt"}
            </button>

            <a
              href={file.blob}
              download={file.name}
              className="p-2 text-gray-600 hover:text-green-600 rounded-lg hover:bg-gray-50"
            >
              <ArrowDownTrayIcon className="w-5 h-5" />
            </a>

            <button
              onClick={() => onDelete(file)}
              disabled={loading}
              className="p-2 text-gray-600 hover:text-red-600 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              <TrashIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
