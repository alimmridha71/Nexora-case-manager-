import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { canDownloadFile } from '../lib/file-access-policy';
describe('file download policy', () => {
 it('rejects cross-client and unshared access', () => {
   assert.equal(canDownloadFile(false,true,false),false);
   assert.equal(canDownloadFile(false,false,true),false);
   assert.equal(canDownloadFile(false,true,true),true);
   assert.equal(canDownloadFile(true,false,false),true);
 });
});
