# Menti — start the app + a public tunnel, then show a QR + link page.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

Write-Host ""
Write-Host "  Starting Menti..." -ForegroundColor Magenta

# 1) Local web server (minimized, stays up)
Start-Process -WindowStyle Minimized cmd -ArgumentList '/c', 'npx http-server -p 8000 -c-1' | Out-Null
Start-Sleep -Seconds 4

# 2) Public tunnel — capture the generated URL
Write-Host "  Creating your public link (a few seconds)..." -ForegroundColor Magenta
$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = Join-Path $PSScriptRoot 'cloudflared.exe'
$psi.Arguments = 'tunnel --url http://localhost:8000'
$psi.RedirectStandardError = $true
$psi.RedirectStandardOutput = $true
$psi.UseShellExecute = $false
$psi.CreateNoWindow = $true
$proc = [System.Diagnostics.Process]::Start($psi)

$url = $null
while (-not $proc.HasExited -and -not $url) {
    $line = $proc.StandardError.ReadLine()
    if ($line -and ($line -match 'https://[a-z0-9-]+\.trycloudflare\.com')) { $url = $matches[0] }
}

if (-not $url) { Write-Host "  Could not create a link. Check your internet and try again." -ForegroundColor Red; Read-Host "Press Enter to exit"; exit 1 }

# 3) Write a QR + link page and open it
$enc = [uri]::EscapeDataString($url)
$html = @"
<!DOCTYPE html><html><head><meta charset='utf-8'><title>Open Menti on your phone</title>
<style>body{font-family:Segoe UI,sans-serif;text-align:center;padding:36px;background:#FCFBFF;color:#1E1B2E}
h1{color:#FF4D6D} a{color:#FF4D6D;font-size:18px;word-break:break-all}
.card{max-width:420px;margin:0 auto;background:#fff;border-radius:20px;padding:26px;box-shadow:0 10px 30px rgba(60,50,90,.15)}
img{width:300px;height:300px;margin:14px 0}</style></head>
<body><div class='card'>
<h1>Open Menti on your phone</h1>
<p>Scan this with your phone camera:</p>
<img src='https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=$enc' alt='QR'>
<p>or open this link on your phone:</p>
<p><a href='$url'>$url</a></p>
<p style='color:#888;font-size:13px'>Keep the black Menti window open while you use the app.</p>
</div></body></html>
"@
$linkPage = Join-Path $PSScriptRoot 'link.html'
$html | Out-File -FilePath $linkPage -Encoding utf8
Start-Process $linkPage

cls
Write-Host ""
Write-Host "  ============================================================" -ForegroundColor Magenta
Write-Host "     MENTI IS LIVE - open this on your PHONE:" -ForegroundColor White
Write-Host ""
Write-Host "     $url" -ForegroundColor Green
Write-Host ""
Write-Host "     A QR code also opened in your browser - just scan it." -ForegroundColor White
Write-Host "     Keep THIS window open while using the app." -ForegroundColor White
Write-Host "  ============================================================" -ForegroundColor Magenta

# 4) Keep the tunnel alive
$proc.WaitForExit()
