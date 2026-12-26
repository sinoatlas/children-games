# Optional. Generates missing voice candidates in tmp only. Never called by build or game.
param([string[]]$Names)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$cues=Get-Content -LiteralPath "$root/editable/全篇朗读.json" -Raw -Encoding utf8 | ConvertFrom-Json -AsHashtable
$folder=Join-Path $root 'tmp/doubao'
New-Item -Type Directory -Force -Path $folder | Out-Null
if(!$Names){$Names=$cues.Keys}
foreach($id in $Names) {
 if(!$cues.Contains($id)){throw 'Unknown cue'}
 $txt="$folder/$id.txt"
 $wav="$folder/$id.wav"
 if(Test-Path -LiteralPath $wav){continue}
 if($id -eq 'line14' -and (Test-Path "$folder/line11.wav")){Copy-Item "$folder/line11.wav" $wav;continue}
 [IO.File]::WriteAllText($txt,$cues[$id].Replace("溅溅","间间").Replace("胡骑","胡旗").Replace("著我","卓我"),[Text.UTF8Encoding]::new($false))
 $how='你是年轻勇敢的木兰，年轻清甜自然的女声，温柔地和身边的小朋友说话，清晰亲切，有笑意，略慢。'
 $rate=-7
 if($id -match '^line'){$how+='像给幼儿慢慢朗诵古诗，有韵律，字音准确，不唱歌。'; $rate=-14}
 if($id -eq 'line04' -or $id -eq 'line21'){$how+='可汗读克寒。'}
 if($id -eq 'line12'){$how+='溅溅读作两个第一声。'}
 if($id -eq 'line15'){$how+='燕山的燕是第一声。'}
 if($id -eq 'line27'){$how+='著读作卓，裳读作常。'}
 if($id -eq 'line28'){$how+='帖读作贴。'}
 $result=speech-cli tts --model seed-tts-2.0 --speaker zh_female_vv_uranus_bigtts --resource-id seed-tts-2.0 --instruction $how --text-file $txt --speech-rate $rate --format wav --sample-rate 24000 --output $wav
 if($LASTEXITCODE){throw "Check synthesis for $id"}
 $data=$result|ConvertFrom-Json
 if($data.warnings){Write-Warning ($data.warnings | ConvertTo-Json -Compress)}
 if($data.prepaid_balance.warnings){Write-Warning ($data.prepaid_balance.warnings | ConvertTo-Json -Compress)}
 if($data.status -ne 'success' -or !$data.audio_file -or (Get-Item -LiteralPath $wav).Length -lt 3000){throw "Incomplete cue $id"}
 Write-Host "$id OK"
}
