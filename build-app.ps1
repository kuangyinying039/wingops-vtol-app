$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$env:ELECTRON_BUILDER_CACHE = Join-Path $PSScriptRoot '.electron-builder-cache'
$env:ELECTRON_BUILDER_BINARIES_MIRROR = 'https://npmmirror.com/mirrors/electron-builder-binaries/'
$env:ELECTRON_MIRROR = 'https://npmmirror.com/mirrors/electron/'
if (-not (Test-Path -LiteralPath 'node_modules')) {
  Write-Host '首次构建：正在安装桌面应用打包依赖...'
  npm install --cache .npm-cache
}
Write-Host '正在生成 Windows 安装版和便携版...'
npm run dist
Write-Host "构建完成：$PSScriptRoot\dist"
