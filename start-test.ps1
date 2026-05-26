param(
  [switch]$SkipMongo,
  [switch]$SkipFrontend
)

$Red = "`e[31m"
$Green = "`e[32m"
$Yellow = "`e[33m"
$Reset = "`e[0m"

Write-Host "${Yellow}=== Iniciando tests del sistema de inventario ===${Reset}"
Write-Host ""

# ── 1. Verificar MongoDB ──────────────────────────────────
if (-not $SkipMongo) {
  Write-Host "${Yellow}[1/4] Verificando MongoDB...${Reset}"
  $mongo = Get-Process -Name "mongod" -ErrorAction SilentlyContinue
  if (-not $mongo) {
    Write-Host "${Red}MongoDB no está corriendo.${Reset}"
    Write-Host "Intentando iniciar MongoDB..."
    try {
      # Intentar rutas comunes de MongoDB
      $mongoPaths = @(
        "C:\Program Files\MongoDB\Server\*\bin\mongod.exe",
        "C:\Program Files\MongoDB\Server\*\bin\mongod.exe",
        "$env:LOCALAPPDATA\MongoDB\mongod.exe"
      )
      $mongoExe = $null
      foreach ($p in $mongoPaths) {
        $found = Get-ChildItem -Path $p -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($found) { $mongoExe = $found.FullName; break }
      }
      if ($mongoExe) {
        $dataDir = "C:\data\db"
        if (-not (Test-Path $dataDir)) { New-Item -ItemType Directory -Path $dataDir -Force | Out-Null }
        Start-Process -FilePath $mongoExe -WindowStyle Hidden
        Start-Sleep -Seconds 3
        Write-Host "${Green}MongoDB iniciado.${Reset}"
      } else {
        Write-Host "${Red}No se encontró MongoDB. Inicialo manualmente.${Reset}"
        exit 1
      }
    } catch {
      Write-Host "${Red}Error al iniciar MongoDB: $_${Reset}"
      exit 1
    }
  } else {
    Write-Host "${Green}MongoDB ya está corriendo.${Reset}"
  }
} else {
  Write-Host "${Yellow}[1/4] Omitiendo verificación de MongoDB${Reset}"
}

# ── 2. Iniciar Backend ────────────────────────────────────
Write-Host "${Yellow}[2/4] Iniciando backend (puerto 5000)...${Reset}"
$backendProcess = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -match "server.js" }
if (-not $backendProcess) {
  $backendDir = Join-Path $PSScriptRoot "backend"
  if (-not (Test-Path "$backendDir\node_modules")) {
    Write-Host "${Yellow}Instalando dependencias del backend...${Reset}"
    Push-Location $backendDir
    npm install | Out-Null
    Pop-Location
  }
  $backendLog = Join-Path $PSScriptRoot "backend-test.log"
  $job = Start-Job -ScriptBlock {
    param($dir, $log)
    Set-Location $dir
    node server.js *> $log
  } -ArgumentList $backendDir, $backendLog
  Start-Sleep -Seconds 4
  Write-Host "${Green}Backend iniciado (PID: $($job.Id)).${Reset}"
} else {
  Write-Host "${Green}Backend ya está corriendo.${Reset}"
}

# ── 3. Iniciar Frontend (opcional) ────────────────────────
if (-not $SkipFrontend) {
  Write-Host "${Yellow}[3/4] Iniciando frontend (puerto 3000)...${Reset}"
  $frontendProcess = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -match "vite" }
  if (-not $frontendProcess) {
    $frontendDir = Join-Path $PSScriptRoot "frontend"
    if (-not (Test-Path "$frontendDir\node_modules")) {
      Write-Host "${Yellow}Instalando dependencias del frontend...${Reset}"
      Push-Location $frontendDir
      npm install | Out-Null
      Pop-Location
    }
    $frontendLog = Join-Path $PSScriptRoot "frontend-test.log"
    $job2 = Start-Job -ScriptBlock {
      param($dir, $log)
      Set-Location $dir
      npx vite --host 2>&1 *> $log
    } -ArgumentList $frontendDir, $frontendLog
    Start-Sleep -Seconds 5
    Write-Host "${Green}Frontend iniciado.${Reset}"
  } else {
    Write-Host "${Green}Frontend ya está corriendo.${Reset}"
  }
} else {
  Write-Host "${Yellow}[3/4] Omitiendo frontend${Reset}"
}

# ── Esperar a que el backend esté listo ─────────────────
Write-Host "${Yellow}Esperando que el backend responda...${Reset}"
$ready = $false
for ($i = 0; $i -lt 15; $i++) {
  try {
    $r = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing -TimeoutSec 2
    if ($r.StatusCode -eq 200) { $ready = $true; break }
  } catch {}
  Start-Sleep -Seconds 1
}
if (-not $ready) {
  Write-Host "${Red}Backend no respondió después de 15 segundos. Revisá backend-test.log${Reset}"
  Write-Host "${Yellow}Últimas líneas del log:${Reset}"
  if (Test-Path "$PSScriptRoot\backend-test.log") {
    Get-Content "$PSScriptRoot\backend-test.log" -Tail 20
  }
  exit 1
}
Write-Host "${Green}Backend listo.${Reset}"
Write-Host ""

# ── 4. Ejecutar Tests ────────────────────────────────────
Write-Host "${Yellow}[4/4] Ejecutando tests...${Reset}"
Write-Host ""

$backendDir = Join-Path $PSScriptRoot "backend"
Push-Location $backendDir

$env:NODE_OPTIONS = "--no-warnings"
node --test tests/*.test.js 2>&1

$exitCode = $LASTEXITCODE
Pop-Location

Write-Host ""
if ($exitCode -eq 0) {
  Write-Host "${Green}╔══════════════════════════════════════╗${Reset}"
  Write-Host "${Green}║  ✅  TODOS LOS TESTS PASARON          ║${Reset}"
  Write-Host "${Green}╚══════════════════════════════════════╝${Reset}"
} else {
  Write-Host "${Red}╔══════════════════════════════════════╗${Reset}"
  Write-Host "${Red}║  ❌  ALGUNOS TESTS FALLARON           ║${Reset}"
  Write-Host "${Red}╚══════════════════════════════════════╝${Reset}"
}

Write-Host ""
Write-Host "${Yellow}Para ver los logs del backend:${Reset}"
Write-Host "  Get-Content `"$PSScriptRoot\backend-test.log`""
Write-Host ""
Write-Host "${Yellow}Para ver los logs del frontend:${Reset}"
Write-Host "  Get-Content `"$PSScriptRoot\frontend-test.log`""

exit $exitCode
