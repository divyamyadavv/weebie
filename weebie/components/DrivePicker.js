"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {Check,ChevronRight,Folder,HardDrive,LoaderCircle,Search,X} from "lucide-react";
import {connectDrive,listDriveFolders,listDriveVideos,selectDriveVideo} from "../lib/drive";

export default function DrivePicker({open,onClose,onSelect,returnTo,roomCode}){
 const [folders,setFolders]=useState([]),[files,setFiles]=useState([]),[folderPage,setFolderPage]=useState(null),[videoPage,setVideoPage]=useState(null),[path,setPath]=useState([]),[query,setQuery]=useState(""),[displayedFolderId,setDisplayedFolderId]=useState(null),[loadingFolders,setLoadingFolders]=useState(false),[loadingVideos,setLoadingVideos]=useState(false),[selecting,setSelecting]=useState(""),[error,setError]=useState(""),[connected,setConnected]=useState(true);
 const listingId=useRef(0),loadedFolderId=useRef(null);
 const folderId=path.length?path[path.length-1].id:"root";
 const loadContents=useCallback(async(parentId,searchTerm,requestId,includeFolders)=>{
  setLoadingVideos(true);setError("");setFiles([]);setVideoPage(null);
  if(includeFolders){setLoadingFolders(true);setFolders([]);setFolderPage(null)}
  try{
   const [folderResult,videoResult]=await Promise.all([
    includeFolders?listDriveFolders(parentId):Promise.resolve(null),
    listDriveVideos(parentId,null,searchTerm)
   ]);
   if(requestId!==listingId.current)return;
   if(folderResult){setFolders(folderResult.folders);setFolderPage(folderResult.nextPageToken);loadedFolderId.current=parentId}
   setDisplayedFolderId(parentId);
   setFiles(videoResult.files);setVideoPage(videoResult.nextPageToken);setConnected(true);
  }catch(exception){
   if(requestId===listingId.current){setError(exception.message);if(exception.status===409)setConnected(false)}
  }finally{
   if(requestId===listingId.current){setLoadingVideos(false);if(includeFolders)setLoadingFolders(false)}
  }
 },[]);
 useEffect(()=>{
  if(open){loadedFolderId.current=null;setDisplayedFolderId(null);setPath([]);setQuery("")}
 },[open]);
 useEffect(()=>{
  if(!open)return;
  const requestId=++listingId.current,parentId=folderId,includeFolders=loadedFolderId.current!==folderId;
  const timer=setTimeout(()=>{void loadContents(parentId,query,requestId,includeFolders)},query?250:0);
  return ()=>{clearTimeout(timer);listingId.current=requestId+1};
 },[open,folderId,query,loadContents]);
 if(!open)return null;
 const connect=async()=>{
  setLoadingVideos(true);setError("");
  try{const result=await connectDrive(returnTo);window.location.assign(result.authorizationUrl)}
  catch(exception){setError(exception.message);setLoadingVideos(false)}
 };
 const choose=async file=>{
  setSelecting(file.id);setError("");
  try{const result=await selectDriveVideo(file.id,roomCode);await onSelect(result.video);onClose()}
  catch(exception){setError(exception.message)}
  finally{setSelecting("")}
 };
 const loadMore=async type=>{
  const requestId=listingId.current,token=type==="folders"?folderPage:videoPage;
  if(!token)return;
  if(type==="folders")setLoadingFolders(true);else setLoadingVideos(true);
  setError("");
  try{
   const result=type==="folders"?await listDriveFolders(folderId,token):await listDriveVideos(folderId,token,query);
   if(requestId!==listingId.current)return;
   if(type==="folders"){setFolders(current=>[...current,...result.folders]);setFolderPage(result.nextPageToken)}
   else{setFiles(current=>[...current,...result.files]);setVideoPage(result.nextPageToken)}
  }catch(exception){
   if(requestId===listingId.current){setError(exception.message);if(exception.status===409)setConnected(false)}
  }finally{
   if(requestId===listingId.current){if(type==="folders")setLoadingFolders(false);else setLoadingVideos(false)}
  }
 };
 const showingCurrentFolder=displayedFolderId===folderId;
 return <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" role="presentation" onMouseDown={event=>event.target===event.currentTarget&&onClose()}>
  <section role="dialog" aria-modal="true" aria-labelledby="drive-picker-title" className="card flex max-h-[min(720px,90vh)] w-full max-w-xl flex-col overflow-hidden border border-white/10 bg-panel shadow-2xl">
   <header className="flex items-center gap-3 border-b border-white/10 p-4"><HardDrive size={18}/><h2 id="drive-picker-title" className="flex-1 text-base font-semibold">Google Drive videos</h2><button className="btn2 !p-2" onClick={onClose} aria-label="Close"><X size={16}/></button></header>
   <div className="flex items-center gap-2 border-b border-white/10 p-3"><Search size={16} className="text-slate-400"/><input autoFocus className="input !py-2" placeholder="Search videos in this folder" value={query} onChange={event=>setQuery(event.target.value)}/></div>
   {connected&&<nav aria-label="Google Drive folder path" className="flex items-center gap-1 overflow-x-auto border-b border-white/10 px-3 py-2 text-xs text-slate-400">
    <button className="shrink-0 rounded px-1.5 py-1 hover:bg-white/5 hover:text-white" aria-current={path.length===0?"page":undefined} onClick={()=>setPath([])}>My Drive</button>
    {path.map((folder,index)=><span key={folder.id} className="flex shrink-0 items-center gap-1"><ChevronRight size={13}/><button className="max-w-32 truncate rounded px-1.5 py-1 hover:bg-white/5 hover:text-white" aria-current={index===path.length-1?"page":undefined} onClick={()=>setPath(path.slice(0,index+1))}>{folder.name}</button></span>)}
   </nav>}
   {error&&<p role="alert" className="mx-3 mt-3 rounded-lg bg-amber-500/10 p-2 text-xs text-amber-200">{error}</p>}
   {!connected&&<div className="grid flex-1 place-items-center p-8 text-center"><div className="space-y-3"><p className="text-sm text-slate-300">Connect the room host&apos;s Google Drive to choose a video.</p><button className="btn" disabled={loadingVideos} onClick={connect}><HardDrive size={15}/>{loadingVideos?"Connecting...":"Connect Google Drive"}</button></div></div>}
   {connected&&<div className="min-h-0 flex-1 overflow-y-auto p-2">
    {!showingCurrentFolder?<p className="flex items-center justify-center gap-2 p-8 text-sm text-slate-400">{error?"Drive contents could not be loaded.":<><LoaderCircle className="animate-spin" size={16}/>Loading Drive contents</>}</p>:<>
     <section aria-label="Folders" className="border-b border-white/10 pb-2">
      <h3 className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Folders</h3>
      {folders.map(folder=><button key={folder.id} onClick={()=>setPath(current=>[...current,folder])} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-white/5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-violet-500/10 text-violet-300"><Folder size={16}/></span><span className="min-w-0 flex-1 truncate">{folder.name}</span><ChevronRight size={16} className="text-slate-500"/></button>)}
      {!folders.length&&!loadingFolders&&<p className="px-3 py-3 text-sm text-slate-500">No folders in this location.</p>}
      {loadingFolders&&<p className="flex items-center gap-2 px-3 py-3 text-xs text-slate-500"><LoaderCircle className="animate-spin" size={14}/>Loading folders</p>}
      {folderPage&&<button className="btn2 my-2 w-full justify-center" disabled={loadingFolders} onClick={()=>loadMore("folders")}>{loadingFolders?<LoaderCircle className="animate-spin" size={15}/>:null}Load more folders</button>}
     </section>
     <section aria-label="Videos" className="pt-2">
      <h3 className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Videos</h3>
      {files.map(file=><button key={file.id} disabled={!!selecting} onClick={()=>choose(file)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-white/5 disabled:opacity-60"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-white/5"><HardDrive size={16}/></span><span className="min-w-0 flex-1"><span className="block truncate">{file.name}</span><span className="block text-xs text-slate-500">{file.mime} · {file.size?`${(file.size/1024/1024).toFixed(0)} MB`:"Size unavailable"}{file.width&&file.height?` · ${file.width}x${file.height}`:""}</span></span>{selecting===file.id?<LoaderCircle className="animate-spin" size={16}/>:<Check size={16} className="text-slate-500"/>}</button>)}
      {loadingVideos&&<p className="flex items-center gap-2 px-3 py-3 text-xs text-slate-500"><LoaderCircle className="animate-spin" size={14}/>Loading videos</p>}
      {!files.length&&!loadingVideos&&!error&&<p className="px-3 py-3 text-sm text-slate-500">{query?"No videos match your search in this folder.":"No supported videos in this folder."}</p>}
      {videoPage&&<button className="btn2 my-2 w-full justify-center" disabled={loadingVideos} onClick={()=>loadMore("videos")}>{loadingVideos?<LoaderCircle className="animate-spin" size={15}/>:null}Load more videos</button>}
     </section>
    </>}
   </div>}
  </section>
 </div>;
}