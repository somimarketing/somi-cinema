# SOMI CINEMA: read-only inventory of a Windows workstation and its ComfyUI install.
#
#   powershell -ExecutionPolicy Bypass -File tools\somi_inventory.ps1
#
# It READS. It writes exactly one file, somi-inventory.json, next to itself, and prints a
# summary. It installs nothing, downloads nothing, deletes nothing, changes no setting and
# starts no service. Read it before you run it; every command below is a query.
#
# Edit the two paths if yours differ. Then send somi-inventory.json back.

param(
  [string]$Comfy = "$env:LOCALAPPDATA\Comfy-Desktop\ComfyUI-Installs\ComfyUI",
  [string]$Somi  = "$env:USERPROFILE\OneDrive\Desktop\somi",
  [string]$Out   = "$PSScriptRoot\somi-inventory.json"
)

$ErrorActionPreference = 'Continue'
function Try-Run { param([scriptblock]$Block) try { & $Block } catch { "error: $($_.Exception.Message)" } }

# Read a text file as a plain string, with nothing attached to it.
#
# Get-Content hangs PSPath, PSParentPath, PSChildName, PSDrive and PSProvider on
# whatever it returns, and ConvertTo-Json serializes those note properties and
# then recurses through the provider and drive objects behind them. The cost is
# exponential in -Depth: this machine's 1243-byte instance-model-paths YAML
# becomes 27 KB of JSON at -Depth 2, 2.2 MB at -Depth 4, and exhausts memory at
# the -Depth 8 this script writes with. That is what OutOfMemoryException on the
# report write was, and it is why the first run of this script wrote nothing.
#
# -join builds a new string, so none of that baggage comes with it.
function Read-Text {
  param([string]$Path)
  if (-not $Path -or -not (Test-Path -LiteralPath $Path)) { return $null }
  try { return ((Get-Content -LiteralPath $Path) -join "`n") }
  catch { return "error: $($_.Exception.Message)" }
}

Write-Host "SOMI CINEMA inventory. Read-only." -ForegroundColor Cyan

# --- machine -----------------------------------------------------------------
# Every CIM value is copied into a plain object of primitives before it goes near
# ConvertTo-Json. Select-Object on a CimInstance keeps the instance behind the
# chosen properties, and -Depth 8 can then walk CimClass and CimInstanceProperties.
# This is prevention, not the fix for anything observed here: the memory
# exhaustion on the report write came from Get-Content, not from these. The rest
# of this script already built its CIM reads this way; cpu and os did not.
$cpu = Try-Run {
  Get-CimInstance Win32_Processor | Select-Object -First 1 | ForEach-Object {
    [pscustomobject]@{ name = "$($_.Name)".Trim(); cores = [int]$_.NumberOfCores
                       threads = [int]$_.NumberOfLogicalProcessors }
  }
}
$osCim = Try-Run { Get-CimInstance Win32_OperatingSystem }
$os = if ($osCim -is [string]) { $osCim } else {
  [pscustomobject]@{ caption = "$($osCim.Caption)"; version = "$($osCim.Version)"
                     build = "$($osCim.BuildNumber)"
                     ram_kb = [double]$osCim.TotalVisibleMemorySize
                     free_ram_kb = [double]$osCim.FreePhysicalMemory }
}
$ramGb = if ($os -isnot [string] -and $os.ram_kb) { [math]::Round($os.ram_kb / 1MB, 1) } else { $null }

$smi = Try-Run {
  & nvidia-smi --query-gpu=name,memory.total,driver_version,compute_cap --format=csv,noheader 2>$null
}
$cudaVer = Try-Run { (& nvidia-smi 2>$null | Select-String 'CUDA Version').ToString().Trim() }

$disks = Try-Run {
  Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" | ForEach-Object {
    [pscustomobject]@{ drive = $_.DeviceID; size_gb = [math]::Round($_.Size/1GB,1); free_gb = [math]::Round($_.FreeSpace/1GB,1) }
  }
}
# physical media type tells SSD from HDD, which decides where models and the pagefile belong
$media = Try-Run {
  Get-PhysicalDisk | ForEach-Object {
    [pscustomobject]@{ name = $_.FriendlyName; media = "$($_.MediaType)"; bus = "$($_.BusType)"; size_gb = [math]::Round($_.Size/1GB,1) }
  }
}
$pagefile = Try-Run {
  Get-CimInstance Win32_PageFileUsage | ForEach-Object {
    [pscustomobject]@{ path = $_.Name; allocated_mb = $_.AllocatedBaseSize; peak_mb = $_.PeakUsage }
  }
}
$pagefileSetting = Try-Run {
  Get-CimInstance Win32_PageFileSetting | ForEach-Object {
    [pscustomobject]@{ path = $_.Name; initial_mb = $_.InitialSize; maximum_mb = $_.MaximumSize }
  }
}

# --- ComfyUI -----------------------------------------------------------------
# Comfy Desktop 2 puts the install directory one level above the checkout:
# ComfyUI-Installs\ComfyUI holds ComfyUI\, standalone-env\ and manifest.json. Read
# the parent and every lookup below lands in the wrong place, which is how the
# first run of this script reported no models, no nodes and no workflows.
$comfyInstall = $Comfy
if (Test-Path -LiteralPath "$Comfy\ComfyUI\comfyui_version.py") { $Comfy = "$Comfy\ComfyUI" }
$comfyManifest = if (Test-Path -LiteralPath "$comfyInstall\manifest.json") {
  Try-Run { Get-Content -LiteralPath "$comfyInstall\manifest.json" -Raw | ConvertFrom-Json }
} else { $null }

$comfyExists = Test-Path -LiteralPath $Comfy
$comfyGit = if ($comfyExists) { Try-Run { & git -C $Comfy log -1 --format='%H %ad %s' 2>$null } } else { $null }
$comfyVersion = if ($comfyExists -and (Test-Path "$Comfy\comfyui_version.py")) {
  Try-Run { (Get-Content "$Comfy\comfyui_version.py" -Raw) -replace '\s+',' ' }
} else { $null }
$extraPaths = if ($comfyExists) { Read-Text "$Comfy\extra_model_paths.yaml" } else { $null }

# Comfy Desktop 2 keeps the collection outside the checkout and names it in a
# per-instance config in Roaming, not in extra_model_paths.yaml. That file is the
# only place the real model root appears on this workstation, so it is read first.
$instanceConfigs = @()
$instanceDir = "$env:APPDATA\Comfy Desktop\instance-model-paths"
if (Test-Path -LiteralPath $instanceDir) {
  $instanceConfigs = Try-Run {
    Get-ChildItem -LiteralPath $instanceDir -File -Filter 'inst-*.yaml' | ForEach-Object {
      [pscustomobject]@{ name = $_.Name; path = $_.FullName; yaml = (Read-Text $_.FullName) }
    }
  }
}

# every model file, with its size and where it lives. Names and sizes only; no file is opened.
$modelRoots = @("$Comfy\models")
foreach ($yaml in @($extraPaths) + @($instanceConfigs | ForEach-Object { $_.yaml })) {
  if (-not $yaml) { continue }
  [regex]::Matches($yaml, '(?m)^\s*base_path:\s*(.+)$') | ForEach-Object {
    $p = $_.Groups[1].Value.Trim().Trim('"').Trim("'")
    if ($p -and (Test-Path -LiteralPath $p)) { $modelRoots += $p }
  }
}
$models = @()
foreach ($root in ($modelRoots | Select-Object -Unique)) {
  if (-not (Test-Path -LiteralPath $root)) { continue }
  # -Include is ignored when the path carries no wildcard, which silently counted
  # every placeholder and every config yaml in a ComfyUI models directory as a
  # model: 46 files where there were 10. The extension is checked here instead.
  $modelExt = @('.safetensors', '.ckpt', '.pt', '.pth', '.bin', '.gguf', '.sft')
  $models += Try-Run {
    Get-ChildItem -LiteralPath $root -Recurse -File -ErrorAction SilentlyContinue |
      Where-Object { $modelExt -contains $_.Extension.ToLower() } |
      ForEach-Object {
        [pscustomobject]@{
          root = $root
          rel  = $_.FullName.Substring($root.Length).TrimStart('\')
          name = $_.Name
          gb   = [math]::Round($_.Length/1GB, 3)
        }
      }
  }
}

$customNodes = if ($comfyExists -and (Test-Path "$Comfy\custom_nodes")) {
  Try-Run {
    Get-ChildItem -LiteralPath "$Comfy\custom_nodes" -Directory |
      Where-Object { $_.Name -ne '__pycache__' } | ForEach-Object {
      [pscustomobject]@{
        name   = $_.Name
        origin = (& git -C $_.FullName config --get remote.origin.url 2>$null)
        commit = (& git -C $_.FullName rev-parse --short HEAD 2>$null)
        reqs   = (Test-Path "$($_.FullName)\requirements.txt")
      }
    }
  }
} else { @() }

# workflows: names, sizes and the node classes each uses. The MiniMax H3 one matters most.
$workflowDirs = @("$Comfy\user\default\workflows", "$Comfy\user\default\ComfyUI\workflows", "$env:USERPROFILE\Documents\ComfyUI\workflows")
$workflows = @()
foreach ($d in $workflowDirs) {
  if (-not (Test-Path -LiteralPath $d)) { continue }
  $workflows += Try-Run {
    Get-ChildItem -LiteralPath $d -Recurse -File -Filter *.json -ErrorAction SilentlyContinue | ForEach-Object {
      $classes = Try-Run {
        $j = Get-Content $_.FullName -Raw | ConvertFrom-Json
        $n = if ($j.nodes) { $j.nodes } else { $j.PSObject.Properties.Value }
        ($n | ForEach-Object { if ($_.type) { $_.type } elseif ($_.class_type) { $_.class_type } } | Sort-Object -Unique) -join ','
      }
      $files = Try-Run {
        $raw = Get-Content $_.FullName -Raw
        ([regex]::Matches($raw, '"([^"]+\.(?:safetensors|ckpt|pt|pth|gguf|bin|sft))"') |
          ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique) -join ','
      }
      [pscustomobject]@{ dir = $d; name = $_.Name; kb = [math]::Round($_.Length/1KB,1)
                         modified = $_.LastWriteTime.ToString('s'); node_classes = $classes; model_files = $files }
    }
  }
}

# python environment: which interpreter, which torch, which CUDA build
# The interpreter that matters is the one with torch in it, because its build is
# what the GPU actually ran. On Comfy Desktop 2 that is the uv virtual
# environment inside the checkout, whose home is standalone-env; standalone-env's
# own python.exe has no torch at all, so it must not come first.
$pythonCandidates = @("$Comfy\.venv\Scripts\python.exe", "$Comfy\venv\Scripts\python.exe",
                      "$comfyInstall\standalone-env\python.exe",
                      "$Comfy\..\..\python\python.exe",
                      "$env:LOCALAPPDATA\Programs\@comfyorgcomfyui-electron\resources\python\python.exe")
$python = $null
foreach ($c in $pythonCandidates) { if (Test-Path -LiteralPath $c) { $python = (Resolve-Path -LiteralPath $c).Path; break } }
if (-not $python) { $python = Try-Run { (Get-Command python -ErrorAction SilentlyContinue).Source } }
$pythonInfo = if ($python) {
  Try-Run {
    $v = & $python -c "import sys;print(sys.version.split()[0])" 2>$null
    $t = & $python -c "import torch;print(torch.__version__, torch.version.cuda, torch.cuda.is_available())" 2>$null
    $pkgs = & $python -m pip list --format=freeze 2>$null
    [pscustomobject]@{ exe = $python; version = "$v"; torch = "$t"; packages = @($pkgs) }
  }
} else { "no python found" }

# is ComfyUI listening, and what does its API say
$api = Try-Run {
  $r = Invoke-RestMethod -Uri 'http://127.0.0.1:8188/system_stats' -TimeoutSec 4
  [pscustomobject]@{ reachable = $true; system = $r.system; devices = $r.devices }
}
$settings = if ($comfyExists) { Read-Text "$Comfy\user\default\comfy.settings.json" } else { $null }

# --- Somi brand folder: names and sizes only, no file contents ---------------
$somiExists = Test-Path -LiteralPath $Somi
$somiTree = if ($somiExists) {
  Try-Run {
    Get-ChildItem -LiteralPath $Somi -Recurse -File -ErrorAction SilentlyContinue |
      Where-Object { $_.Length -gt 0 } |
      Select-Object -First 4000 |
      ForEach-Object {
        [pscustomobject]@{ rel = $_.FullName.Substring($Somi.Length).TrimStart('\')
                           ext = $_.Extension.ToLower(); kb = [math]::Round($_.Length/1KB,1) }
      }
  }
} else { @() }

# --- write --------------------------------------------------------------------
$report = [ordered]@{
  generated   = (Get-Date).ToString('s')
  machine     = [ordered]@{ cpu = $cpu; os = $os.caption; os_build = $os.build; ram_gb = $ramGb
                            gpu_csv = @($smi); cuda = $cudaVer; disks = @($disks); physical_disks = @($media)
                            pagefile_usage = @($pagefile); pagefile_setting = @($pagefileSetting) }
  comfyui     = [ordered]@{ path = $Comfy; install_path = $comfyInstall; exists = $comfyExists
                            git = $comfyGit; version_file = $comfyVersion; manifest = $comfyManifest
                            extra_model_paths = $extraPaths
                            instance_model_paths = @($instanceConfigs)
                            model_roots = @($modelRoots | Select-Object -Unique)
                            settings = $settings; api = $api
                            custom_nodes = @($customNodes) }
  python      = $pythonInfo
  models      = @($models)
  workflows   = @($workflows)
  somi_folder = [ordered]@{ path = $Somi; exists = $somiExists; files = @($somiTree) }
}
# Each section is serialized on its own and the document assembled from the
# pieces. Two reasons, both learned the hard way on this workstation:
#
#   - One ConvertTo-Json over the whole report threw OutOfMemoryException, and
#     piping it straight into Set-Content printed "Wrote <file>" over a file that
#     had never been written. A lying success is worse than a visible failure.
#   - A section that cannot be serialized should cost its own section, not the
#     other nine. The one that fails says so in the file, under _errors.
$parts = @()
$failed = @()
foreach ($key in $report.Keys) {
  $value = $report[$key]
  $piece = $null
  try { $piece = ConvertTo-Json -InputObject $value -Depth 8 }
  catch {
    $failed += "$key ($($_.Exception.GetType().Name))"
    $piece = 'null'
  }
  $parts += '"' + $key + '": ' + $piece
}
if ($failed.Count) {
  $parts += '"_errors": ' + (ConvertTo-Json -InputObject @($failed) -Depth 2)
}
Set-Content -LiteralPath $Out -Value ("{`n" + ($parts -join ",`n") + "`n}") -Encoding UTF8
if ($failed.Count) {
  Write-Host "Could not serialize: $($failed -join ', '). Written as null." -ForegroundColor Yellow
}

$totalGb = ($models | Measure-Object -Property gb -Sum).Sum
Write-Host ""
Write-Host "GPU        : $($smi -join ' | ')"
Write-Host "RAM        : $ramGb GB"
Write-Host "Disks      : $(($disks | ForEach-Object { "$($_.drive) $($_.free_gb)/$($_.size_gb) GB free" }) -join ', ')"
Write-Host "ComfyUI    : $(if ($comfyExists) { $Comfy } else { 'NOT FOUND at ' + $Comfy })"
Write-Host "Models     : $($models.Count) files, $([math]::Round($totalGb,1)) GB"
Write-Host "Custom nodes: $(@($customNodes).Count)"
Write-Host "Workflows  : $($workflows.Count)"
Write-Host "Somi folder: $(if ($somiExists) { "$($somiTree.Count) files" } else { 'NOT FOUND at ' + $Somi })"
Write-Host ""
Write-Host "Wrote $Out" -ForegroundColor Green
Write-Host "Send that file back. It holds no file contents except ComfyUI's own config." -ForegroundColor Green
