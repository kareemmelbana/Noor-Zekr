$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$publicPath = Join-Path $PSScriptRoot '../public'
$source = [System.Drawing.Image]::FromFile((Join-Path $publicPath 'favicon.png'))
try {
  foreach ($size in @(192, 512)) {
    $bitmap = [System.Drawing.Bitmap]::new($size, $size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.DrawImage($source, 0, 0, $size, $size)
      $bitmap.Save((Join-Path $publicPath "icon-$size.png"), [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $graphics.Dispose()
      $bitmap.Dispose()
    }
  }
} finally {
  $source.Dispose()
}
