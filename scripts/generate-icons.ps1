# Generates the PWA PNG icons without extra dependencies.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$iconDir = Join-Path $root 'public/icons'
New-Item -ItemType Directory -Force -Path $iconDir | Out-Null

function New-WeatherIcon {
  param(
    [int]$Size,
    [string]$Path
  )

  $bitmap = New-Object System.Drawing.Bitmap($Size, $Size)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

  $rect = New-Object System.Drawing.Rectangle(0, 0, $Size, $Size)
  $background = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $rect,
    [System.Drawing.Color]::FromArgb(255, 14, 116, 144),
    [System.Drawing.Color]::FromArgb(255, 2, 132, 199),
    45
  )
  $graphics.FillRectangle($background, $rect)

  $sun = New-Object System.Drawing.SolidBrush(
    [System.Drawing.Color]::FromArgb(255, 253, 230, 138)
  )
  $graphics.FillEllipse(
    $sun,
    [single]($Size * 0.56),
    [single]($Size * 0.16),
    [single]($Size * 0.24),
    [single]($Size * 0.24)
  )

  $cloud = New-Object System.Drawing.SolidBrush(
    [System.Drawing.Color]::FromArgb(255, 248, 250, 252)
  )
  $graphics.FillEllipse(
    $cloud,
    [single]($Size * 0.22),
    [single]($Size * 0.46),
    [single]($Size * 0.30),
    [single]($Size * 0.30)
  )
  $graphics.FillEllipse(
    $cloud,
    [single]($Size * 0.38),
    [single]($Size * 0.36),
    [single]($Size * 0.36),
    [single]($Size * 0.36)
  )
  $graphics.FillEllipse(
    $cloud,
    [single]($Size * 0.56),
    [single]($Size * 0.48),
    [single]($Size * 0.24),
    [single]($Size * 0.24)
  )
  $graphics.FillRectangle(
    $cloud,
    [single]($Size * 0.22),
    [single]($Size * 0.60),
    [single]($Size * 0.58),
    [single]($Size * 0.16)
  )

  $bitmap.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)

  $background.Dispose()
  $sun.Dispose()
  $cloud.Dispose()
  $graphics.Dispose()
  $bitmap.Dispose()
}

New-WeatherIcon -Size 192 -Path (Join-Path $iconDir 'icon-192.png')
New-WeatherIcon -Size 512 -Path (Join-Path $iconDir 'icon-512.png')
New-WeatherIcon -Size 512 -Path (Join-Path $iconDir 'icon-maskable-512.png')
New-WeatherIcon -Size 180 -Path (Join-Path $iconDir 'apple-touch-icon.png')

Write-Host "PWA icons generated in $iconDir"
