# Cuenta los minutos de render usados en el mes y bloquea si se llega al limite.
# Uso:  .\guardar_minutos.ps1            -> informa y bloquea sobre el 80 %
#        .\guardar_minutos.ps1 -SoloVer   -> solo informa
param(
  [int]$LimitePorCiento = 80,
  [switch]$SoloVer
)

$gh = 'C:\Users\trini\AppData\Local\Programs\gh\bin\gh.exe'
$repo = 'Mauricioed123/kolegio-render'
$incluidos = 2000   # minutos gratis al mes en repos privados (plan gratuito)

$inicioMes = (Get-Date -Day 1 -Hour 0 -Minute 0 -Second 0).ToUniversalTime()
$json = & $gh api "repos/$repo/actions/runs?per_page=100" 2>$null
if (-not $json) { Write-Host 'No se pudo consultar el uso (¿existe el repositorio?)'; exit 2 }

$runs = ($json | ConvertFrom-Json).workflow_runs
$minutos = 0.0
$cuenta = 0
foreach ($r in $runs) {
  if (-not $r.run_started_at) { continue }
  $t = [datetime]::Parse($r.run_started_at).ToUniversalTime()
  if ($t -lt $inicioMes) { continue }
  $fin = [datetime]::Parse($r.updated_at).ToUniversalTime()
  $min = [math]::Ceiling(($fin - $t).TotalMinutes)   # GitHub redondea hacia arriba
  if ($min -lt 1) { $min = 1 }
  $minutos += $min
  $cuenta++
}

$porcentaje = [math]::Round(($minutos / $incluidos) * 100, 1)
Write-Host ("Mes en curso: {0} ejecuciones, {1} minutos de {2} incluidos ({3} %)." -f $cuenta, $minutos, $incluidos, $porcentaje)
Write-Host ("Limite de seguridad: {0} % = {1} minutos." -f $LimitePorCiento, [math]::Round($incluidos * $LimitePorCiento / 100))

if ($porcentaje -ge $LimitePorCiento -and -not $SoloVer) {
  Write-Host 'ALTO: ya se llego al limite de seguridad. No se lanza el render.' -ForegroundColor Red
  exit 1
}
exit 0
