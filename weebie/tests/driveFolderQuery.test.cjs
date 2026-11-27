const test=require("node:test");
const assert=require("node:assert/strict");
const {buildDriveFolderQuery}=require("../lib/driveFolderQuery.cjs");

test("lists folders only under the Drive root or selected parent",()=>{
 assert.equal(
  buildDriveFolderQuery("root","folders"),
  "trashed = false and 'root' in parents and mimeType = 'application/vnd.google-apps.folder'"
 );
 assert.match(buildDriveFolderQuery("folder_123456","folders"),/'folder_123456' in parents/);
});

test("searches videos only within the selected folder and escapes query literals",()=>{
 assert.equal(
  buildDriveFolderQuery("folder_123456","videos","  Anime's \\ movies  "),
  "trashed = false and 'folder_123456' in parents and mimeType contains 'video/' and name contains 'Anime\\'s \\\\ movies'"
 );
});
