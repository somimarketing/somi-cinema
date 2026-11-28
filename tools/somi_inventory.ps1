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

Write-Host "SOMI CINEMA inventory. Read-only." -ForegroundColor Cyan

# --- machine -----------------------------------------------------------------
$cpu  = Try-Run { Get-CimInstance Win32_Processor | Select-Object -First 1 Name, NumberOfCores, NumberOfLogicalProcessors }
$os   = Try-Run { Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, BuildNumber, TotalVisibleMemorySize, FreePhysicalMemory }
$ramGb = if ($os.TotalVisibleMemorySize) { [math]::Round($os.TotalVisibleMemorySize / 1MB, 1) } else { $null }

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
$comfyExists = Test-Path -LiteralPath $Comfy
$comfyGit = if ($comfyExists) { Try-Run { & git -C $Comfy log -1 --format='%H %ad %s' 2>$null } } else { $null }
$comfyVersion = if ($comfyExists -and (Test-Path "$Comfy\comfyui_version.py")) {
  Try-Run { (Get-Content "$Comfy\comfyui_version.py" -Raw) -replace '\s+',' ' }
} else { $null }
$extraPaths = if ($comfyExists -and (Test-Path "$Comfy\extra_model_paths.yaml")) {
  Try-Run { Get-Content "$Comfy\extra_model_paths.yaml" -Raw }
} else { $null }

# every model file, with its size and where it lives. Names and sizes only; no file is opened.
$modelRoots = @("$Comfy\models")
if ($extraPaths) {
  [regex]::Matches($extraPaths, '(?m)base_path:\s*(.+)$') | ForEach-Object {
    $p = $_.Groups[1].Value.Trim().Trim('"').Trim("'")
    if ($p -and (Test-Path -LiteralPath $p)) { $modelRoots += $p }
  }
}
$models = @()
foreach ($root in ($modelRoots | Select-Object -Unique)) {
  if (-not (Test-Path -LiteralPath $root)) { continue }
  $models += Try-Run {
    Get-ChildItem -LiteralPath $root -Recurse -File -Include *.safetensors,*.ckpt,*.pt,*.pth,*.bin,*.gguf,*.sft -ErrorAction SilentlyContinue |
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
    Get-ChildItem -LiteralPath "$Comfy\custom_nodes" -Directory | ForEach-Object {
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
$pythonCandidates = @("$Comfy\..\..\python\python.exe", "$Comfy\.venv\Scripts\python.exe",
                      "$Comfy\venv\Scripts\python.exe", "$env:LOCALAPPDATA\Programs\@comfyorgcomfyui-electron\resources\python\python.exe")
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
$settings = if ($comfyExists -and (Test-Path "$Comfy\user\default\comfy.settings.json")) {
  Try-Run { Get-Content "$Comfy\user\default\comfy.settings.json" -Raw }
} else { $null }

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
  machine     = [ordered]@{ cpu = $cpu; os = $os.Caption; os_build = $os.BuildNumber; ram_gb = $ramGb
                            gpu_csv = @($smi); cuda = $cudaVer; disks = @($disks); physical_disks = @($media)
                            pagefile_usage = @($pagefile); pagefile_setting = @($pagefileSetting) }
  comfyui     = [ordered]@{ path = $Comfy; exists = $comfyExists; git = $comfyGit; version_file = $comfyVersion
                            extra_model_paths = $extraPaths; settings = $settings; api = $api
                            custom_nodes = @($customNodes) }
  python      = $pythonInfo
  models      = @($models)
  workflows   = @($workflows)
  somi_folder = [ordered]@{ path = $Somi; exists = $somiExists; files = @($somiTree) }
}
$report | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $Out -Encoding UTF8

$totalGb = ($models | Measure-Object -Property gb -Sum).Sum
Write-Host ""
Write-Host "GPU        : $($smi -join ' | ')"
Write-Host "RAM        : $ramGb GB"
Write-Host "Disks      : $(($disks | ForEach-Object { "$($_.drive) $($_.free_gb)/$($_.size_gb) GB free" }) -join ', ')"
Write-Host "ComfyUI    : $(if ($comfyExists) { $Comfy } else { 'NOT FOUND at ' + $Comfy })"
Write-Host "Models     : $($models.Count) files, $([math]::Round($totalGb,1)) GB"
Write-Host "Custom nodes: $($customNodes.Count)"
Write-Host "Workflows  : $($workflows.Count)"
Write-Host "Somi folder: $(if ($somiExists) { "$($somiTree.Count) files" } else { 'NOT FOUND at ' + $Somi })"
Write-Host ""
Write-Host "Wrote $Out" -ForegroundColor Green
Write-Host "Send that file back. It holds no file contents except ComfyUI's own config." -ForegroundColor Green
