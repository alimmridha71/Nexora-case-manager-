import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ClientDocumentVersions, { type ClientCaseFileVersion } from '../../components/ClientDocumentVersions';

const versions: ClientCaseFileVersion[] = [
  { file_id: 41, file_name: 'engagement-letter.pdf', size_bytes: 2048, created_at: '2026-12-09T12:00:00.000Z', version_group_id: 'group-a', version_number: 2 },
  { file_id: 39, file_name: 'engagement-letter.pdf', size_bytes: 1024, created_at: '2026-12-08T12:00:00.000Z', version_group_id: 'group-a', version_number: 1 },
];

describe('client document versions component', () => {
  it('renders a version selector and links the selected file to its guarded download route', () => {
    const html = renderToStaticMarkup(createElement(ClientDocumentVersions, { files: versions }));
    expect(html).toContain('Document version');
    expect(html).toContain('Version 2');
    expect(html).toContain('Version 1');
    expect(html).toContain('href="/api/files/41"');
    expect(html).toContain('Download version 2');
  });

  it('shows an empty state when there are no shared files', () => {
    const html = renderToStaticMarkup(createElement(ClientDocumentVersions, { files: [] }));
    expect(html).toContain('No documents have been shared yet.');
  });
});

