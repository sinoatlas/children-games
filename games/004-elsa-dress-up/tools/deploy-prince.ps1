param(
  [ValidateSet('Inspect','Activate','Verify','Rollback')][string]$Mode = 'Inspect',
  [Parameter(Mandatory=$true)][string]$Release,
  [Parameter(Mandatory=$true)][string]$ArchiveHash,
  [int]$Parts = 0
)
$ErrorActionPreference = 'Stop'
$root = 'C:\wwwroot\youyoustar.cn'
$target = Join-Path $root 'prince'
if ($Release -notmatch '^\d{8}-[a-f0-9]{12}$') { throw 'Invalid release' }
$work = 'C:\var\prince-publish\' + $Release
if ([IO.Path]::GetFullPath($target) -ne 'C:\wwwroot\youyoustar.cn\prince' -or [IO.Path]::GetFullPath($work) -ne ('C:\var\prince-publish\' + $Release)) { throw 'Path outside deployment boundary' }
function Hash-File($path) {
  $hash = [Security.Cryptography.SHA256]::Create(); $stream = [IO.File]::OpenRead($path)
  try { return [BitConverter]::ToString($hash.ComputeHash($stream)).Replace('-','').ToLowerInvariant() } finally { $stream.Dispose(); $hash.Dispose() }
}
function Fingerprint($path) {
  $base = [IO.Path]::GetFullPath($path).TrimEnd('\')
  $rows = @(Get-ChildItem -LiteralPath $path -File -Recurse | Sort-Object FullName | ForEach-Object { $_.FullName.Substring($base.Length) + ':' + (Hash-File $_.FullName) })
  $hash = [Security.Cryptography.SHA256]::Create()
  try { return [BitConverter]::ToString($hash.ComputeHash([Text.Encoding]::UTF8.GetBytes(($rows -join "`n")))).Replace('-','').ToLowerInvariant() } finally { $hash.Dispose() }
}
function Siblings {
  $result = @{}
  foreach ($item in Get-ChildItem -LiteralPath $root -Force) {
    if ($item.Name -eq 'prince') { continue }
    $result[$item.Name] = if ($item.PSIsContainer) { Fingerprint $item.FullName } else { Hash-File $item.FullName }
  }
  $result['nginx-vhost'] = Hash-File 'C:\BtSoft\nginx\conf\vhost\youyoustar.cn.conf'
  return $result
}
function Check-Siblings($before) {
  $now = Siblings
  if (@($before.PSObject.Properties).Count -ne $now.Count) { throw 'Sibling count changed' }
  foreach ($property in $before.PSObject.Properties) { if ($now[$property.Name] -ne $property.Value) { throw ('Sibling changed: ' + $property.Name) } }
}
function Check-Files($folder,$manifest) {
  $count = 0
  foreach ($property in $manifest.PSObject.Properties) {
    if ($property.Name -match '(^/|\\|\.\.)') { throw 'Unsafe manifest path' }
    $file = Join-Path $folder $property.Name
    if (!(Test-Path -LiteralPath $file -PathType Leaf) -or (Hash-File $file) -ne $property.Value.sha256) { throw ('File mismatch: ' + $property.Name) }
    $count++
  }
  if (@(Get-ChildItem -LiteralPath $folder -File -Recurse).Count -ne $count) { throw 'Unexpected file count' }
  return $count
}
if ($Mode -eq 'Inspect') {
  New-Item -ItemType Directory -Force -Path $work | Out-Null
  $baselineFile = Join-Path $work 'before.json'
  if (!(Test-Path -LiteralPath $baselineFile)) {
    $exists = Test-Path -LiteralPath $target -PathType Container
    $baseline = @{ siblings=(Siblings); targetExists=$exists; targetHash=$(if ($exists) { Fingerprint $target } else { $null }); capturedAt=(Get-Date).ToUniversalTime().ToString('o') }
    $baseline | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $baselineFile -Encoding UTF8
  }
  Get-Content -LiteralPath $baselineFile -Raw
  exit 0
}
$before = Get-Content -LiteralPath (Join-Path $work 'before.json') -Raw | ConvertFrom-Json
if ($Mode -eq 'Rollback') {
  $manifest = Get-Content -LiteralPath (Join-Path $work 'unpack\manifest.json') -Raw | ConvertFrom-Json
  $backup = Join-Path $work 'previous-prince'; $failed = Join-Path $work 'failed-prince'
  foreach ($path in @($backup,$failed)) { if (![IO.Path]::GetFullPath($path).StartsWith([IO.Path]::GetFullPath($work) + '\',[StringComparison]::OrdinalIgnoreCase)) { throw 'Rollback outside staging boundary' } }
  if ($before.targetExists -and !(Test-Path -LiteralPath $backup -PathType Container)) { throw 'Rollback backup is missing' }
  if (Test-Path -LiteralPath $failed) { throw 'Rollback destination already exists' }
  if (Test-Path -LiteralPath $target) { $null = Check-Files $target $manifest; Move-Item -LiteralPath $target -Destination $failed }
  if ($before.targetExists) { Move-Item -LiteralPath $backup -Destination $target }
  Check-Siblings $before.siblings
  @{ release=$Release; rolled_back=$true; restored_previous=$before.targetExists; failed_copy=$failed } | ConvertTo-Json -Compress
  exit 0
}
if ($Mode -eq 'Activate') {
  Check-Siblings $before.siblings
  if ((Test-Path -LiteralPath $target -PathType Container) -ne $before.targetExists) { throw 'Target changed since inspection' }
  if ($before.targetExists -and (Fingerprint $target) -ne $before.targetHash) { throw 'Target contents changed since inspection' }
  $zip = Join-Path $work 'release.zip'; $stream = [IO.File]::Open($zip,[IO.FileMode]::Create)
  try { for ($index=0;$index -lt $Parts;$index++) { $bytes=[IO.File]::ReadAllBytes((Join-Path $work ('part-{0:D4}' -f $index))); $stream.Write($bytes,0,$bytes.Length) } } finally { $stream.Dispose() }
  if ((Hash-File $zip) -ne $ArchiveHash) { throw 'Archive checksum mismatch' }
  $unpack = Join-Path $work 'unpack'
  if (Test-Path -LiteralPath $unpack) { throw 'Staging exists; refusing overwrite' }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [IO.Compression.ZipFile]::ExtractToDirectory($zip,$unpack)
  $manifest = Get-Content -LiteralPath (Join-Path $unpack 'manifest.json') -Raw | ConvertFrom-Json
  $site = Join-Path $unpack 'site'; $backup = Join-Path $work 'previous-prince'; $failed = Join-Path $work 'failed-prince'
  foreach ($path in @($site,$backup,$failed)) { if (![IO.Path]::GetFullPath($path).StartsWith([IO.Path]::GetFullPath($work) + '\',[StringComparison]::OrdinalIgnoreCase)) { throw 'Move outside staging boundary' } }
  $count = Check-Files $site $manifest
  if ((Test-Path -LiteralPath $backup) -or (Test-Path -LiteralPath $failed)) { throw 'Backup exists; refusing overwrite' }
  if ($before.targetExists) { Move-Item -LiteralPath $target -Destination $backup }
  try {
    Move-Item -LiteralPath $site -Destination $target
    $count = Check-Files $target $manifest
    Check-Siblings $before.siblings
  } catch {
    if (Test-Path -LiteralPath $target) { Move-Item -LiteralPath $target -Destination $failed }
    if ($before.targetExists) { Move-Item -LiteralPath $backup -Destination $target }
    throw
  }
  @{ url='https://youyoustar.cn/prince/'; files=$count; server_verified=$true; siblings_unchanged=$true; backup=$(if ($before.targetExists) { $backup } else { $null }); release=$Release } | ConvertTo-Json -Compress
} else {
  $manifest = Get-Content -LiteralPath (Join-Path $work 'unpack\manifest.json') -Raw | ConvertFrom-Json
  $count = Check-Files $target $manifest; Check-Siblings $before.siblings
  @{ files=$count; server_verified=$true; siblings_unchanged=$true; release=$Release } | ConvertTo-Json -Compress
}
