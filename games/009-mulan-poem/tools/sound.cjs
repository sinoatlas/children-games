const {execFileSync}=require('node:child_process'), fs=require('node:fs');
const cues=JSON.parse(fs.readFileSync('editable/旁白.json','utf8'));
for(const id of Object.keys(cues)){
 const src='tmp/voice/'+id+'.wav';
 if(!fs.existsSync(src))continue;
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',src,'-map_metadata','-1','-af','highpass=f=65,loudnorm=I=-17:TP=-2:LRA=9,afade=t=in:d=0.004,areverse,afade=t=in:d=0.016,areverse,adelay=40:all=1,apad=pad_dur=0.09','-ar','24000','-ac','1','-b:a','80k','assets/voice/'+id+'.mp3']);
}
