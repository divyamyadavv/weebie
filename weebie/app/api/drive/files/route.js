import {listDriveFolders,listDriveVideos,logDriveFailure} from "../../../../lib/driveServer";
import {HttpError,jsonError,verifyFirebaseIdToken} from "../../../../lib/serverFirebase";

export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function GET(request){
 let stage="session";
 try{
  const user=await verifyFirebaseIdToken(request),params=new URL(request.url).searchParams;
  const type=params.get("type")||"videos",parentId=params.get("parentId")||"root",pageToken=params.get("pageToken")||undefined;
  if(type!=="folders"&&type!=="videos")throw new HttpError(400,"Request a Drive folder or video list.");
  stage="file_listing";
  const result=type==="folders"
   ?await listDriveFolders(user.uid,parentId,pageToken)
   :await listDriveVideos(user.uid,parentId,pageToken,params.get("search")||"");
  return Response.json(result,{headers:{"Cache-Control":"no-store"}});
 }catch(error){logDriveFailure("files",stage,error);return jsonError(error)}
}