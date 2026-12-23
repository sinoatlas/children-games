# Optional. Generates missing voice candidates in tmp only. Never called by build or game.
param([string[]]$Names)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$cues=Get-Content -LiteralPath "$root/editable/旁白.json" -Raw -Encoding utf8 | ConvertFrom-Json -AsHashtable
$folder=Join-Path $root 'tmp/voice'
New-Item -Type Directory -Force -Path $folder | Out-Null
if(!$Names){$Names=$cues.Keys}
foreach($id in $Names) {
 if(!$cues.Contains($id)){throw 'Unknown cue'}
 $txt="$folder/$id.txt"
 $wav="$folder/$id.wav"
 if(Test-Path -LiteralPath $wav){continue}
 [IO.File]::WriteAllText($txt,$cues[$id],[Text.UTF8Encoding]::new($false))
 $how='你是年轻勇敢的木兰，年轻清甜自然的女声，温柔地和身边的小朋友说话，清晰亲切，有笑意，略慢。'
 $rate=-7
 if($id -match '^(p\d|intro)$'){$how+='像给幼儿慢慢朗诵古诗，有韵律，字音准确，不唱歌。'; $rate=-18}
 if($id -match '^q\d$'){$how+='读完这三个字，最后一个字微微上扬，等小朋友接诗。'; $rate=-18}
 if($id -eq 'p3'){$rate=-28}
 $result=speech-cli tts --model seed-tts-2.0 --speaker zh_female_vv_uranus_bigtts --resource-id seed-tts-2.0 --instruction $how --text-file $txt --speech-rate $rate --format wav --sample-rate 24000 --output $wav
 if($LASTEXITCODE){throw "Check synthesis for $id"}
 $data=$result|ConvertFrom-Json
 if($data.warnings){Write-Warning ($data.warnings | ConvertTo-Json -Compress)}
 if($data.prepaid_balance.warnings){Write-Warning ($data.prepaid_balance.warnings | ConvertTo-Json -Compress)}
 if($data.status -ne 'success' -or !$data.audio_file -or (Get-Item -LiteralPath $wav).Length -lt 3000){throw "Incomplete cue $id"}
 Write-Host "$id OK"
}
