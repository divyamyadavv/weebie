function escapeQueryValue(value){
 return String(value).replace(/\\/g,"\\\\").replace(/'/g,"\\'");
}

function buildDriveFolderQuery(parentId,type,searchTerm=""){
 if(type!=="folders"&&type!=="videos")throw new TypeError("Drive list type must be folders or videos.");
 const clauses=["trashed = false",`'${escapeQueryValue(parentId)}' in parents`];
 if(type==="folders"){
  clauses.push("mimeType = 'application/vnd.google-apps.folder'");
 }else{
  clauses.push("mimeType contains 'video/'");
  const search=String(searchTerm).trim();
  if(search)clauses.push(`name contains '${escapeQueryValue(search)}'`);
 }
 return clauses.join(" and ");
}

module.exports={buildDriveFolderQuery};
