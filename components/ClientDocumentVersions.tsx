'use client';

import { useId, useState } from 'react';

export type ClientCaseFileVersion = {
  file_id: number;
  file_name: string;
  size_bytes: number;
  created_at: string;
  version_group_id: string | null;
  version_number: number;
};

function DocumentVersionGroup({ versions }: { versions: ClientCaseFileVersion[] }) {
  const selectId = useId();
  const latest = versions[0];
  const [selectedId, setSelectedId] = useState(String(latest.file_id));
  const selected = versions.find((version) => String(version.file_id) === selectedId) || latest;

  return (
    <li className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-xs">
      <p className="font-semibold text-white">{latest.file_name}</p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={selectId} className="mb-1 block text-[11px] text-neutral-400">Document version</label>
          <select
            id={selectId}
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
            className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100"
          >
            {versions.map((version) => (
              <option key={version.file_id} value={version.file_id}>
                Version {version.version_number} · {version.file_name}
              </option>
            ))}
          </select>
        </div>
        <a href={`/api/files/${selected.file_id}`} className="rounded-lg bg-burgundy px-3 py-2 font-semibold text-white hover:brightness-110">
          Download version {selected.version_number}
        </a>
        <span className="text-neutral-500">{(selected.size_bytes / 1024).toFixed(0)} KB · {new Date(selected.created_at).toLocaleDateString()}</span>
      </div>
    </li>
  );
}

export default function ClientDocumentVersions({ files }: { files: ClientCaseFileVersion[] }) {
  const groups = new Map<string, ClientCaseFileVersion[]>();
  for (const file of files) {
    const key = file.version_group_id || `file-${file.file_id}`;
    const group = groups.get(key) || [];
    group.push(file);
    groups.set(key, group);
  }

  const orderedGroups = [...groups.values()].map((versions) =>
    versions.sort((a, b) => b.version_number - a.version_number || b.file_id - a.file_id),
  );

  return (
    <ul className="space-y-3">
      {orderedGroups.map((versions) => <DocumentVersionGroup key={versions[0].version_group_id || versions[0].file_id} versions={versions} />)}
      {orderedGroups.length === 0 && <li className="text-xs text-neutral-500">No documents have been shared yet.</li>}
    </ul>
  );
}

