# Export every slide of a .pptx to PNG via the installed PowerPoint, for visual QA.
# Usage (PowerShell): & "<this file>" -Deck "<path\deck.pptx>" -Out "<folder>"
param([Parameter(Mandatory)] [string]$Deck, [Parameter(Mandatory)] [string]$Out)
New-Item -ItemType Directory -Force $Out | Out-Null
$app = New-Object -ComObject PowerPoint.Application
try {
  $p = $app.Presentations.Open((Resolve-Path $Deck).Path, $true, $false, $false)
  $i = 1
  foreach ($s in $p.Slides) { $s.Export((Join-Path $Out "s$i.png"), "PNG", 1600, 900); $i++ }
  $p.Close()
  "exported $($i - 1) slides to $Out"
} finally { $app.Quit() }
