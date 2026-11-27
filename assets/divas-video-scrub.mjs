/* Decode an exact source frame when scrubbing; playback itself stays on the native player. */
import {Input,ALL_FORMATS,BlobSource,CanvasSink} from './vendor/mediabunny/mediabunny.min.mjs';
export class ScrubFrames {
 constructor(){this.sources=new Map();}
 async frame(asset,time){
  if(!globalThis.VideoDecoder)return null;
  let entry=this.sources.get(asset.id);if(!entry){
   const input=new Input({formats:ALL_FORMATS,source:new BlobSource(asset.blob)});
   entry={input,ready:(async()=>{const track=await input.getPrimaryVideoTrack();if(!track||!await track.canDecode())return null;
    const width=Math.max(1,Math.round(asset.width*Math.min(1,960/Math.max(asset.width,asset.height))));
    return new CanvasSink(track,{width,poolSize:0,alpha:true});})().catch(()=>null)};this.sources.set(asset.id,entry);
  }
  const sink=await entry.ready;if(!sink)return null;
  const sample=await sink.getCanvas(Math.max(0,Math.min(time,asset.duration-1e-4)));return sample?.canvas||null;
 }
 retain(ids){for(const [id,e] of this.sources)if(!ids.has(id)){this.sources.delete(id);try{e.input.dispose();}catch{}}}
}
