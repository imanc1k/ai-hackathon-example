# Запуск Qadam на этом компьютере с моделью Groq (облако).
# Только для своего компьютера и демо: Docker-образ для жюри работает с локальной Qwen без интернета.
# Другая модель Groq: перед запуском выполните  $env:GROQ_MODEL = "имя-модели"
# Забыть сохранённый ключ:  [Environment]::SetEnvironmentVariable("GROQ_API_KEY", $null, "User")
$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot
$Host.UI.RawUI.WindowTitle = "Qadam + Groq"

function Stop-WithMessage([string]$text) {
  Write-Host $text -ForegroundColor Red
  Read-Host "Нажмите Enter, чтобы закрыть окно" | Out-Null
  exit 1
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Stop-WithMessage "Не найден Node.js. Установите Node.js 22 LTS с https://nodejs.org и запустите этот файл снова."
}
$version = (& node --version).Trim()
if ([int]($version.TrimStart("v").Split(".")[0]) -lt 20) {
  Stop-WithMessage "Нужен Node.js 20 или новее, у вас $version. Установите Node.js 22 LTS с https://nodejs.org."
}

$key = $env:GROQ_API_KEY
if (-not $key) { $key = [Environment]::GetEnvironmentVariable("GROQ_API_KEY", "User") }
if (-not $key) {
  Write-Host "Нужен ключ Groq API. Создать его можно на https://console.groq.com/keys"
  $secure = Read-Host "Вставьте ключ (правый клик или Ctrl+V, символы не видны) и нажмите Enter" -AsSecureString
  $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { $key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
  $key = "$key".Trim()
  if (-not $key) { Stop-WithMessage "Ключ пустой. Запустите файл снова и вставьте ключ." }
  if ($key -notlike "gsk_*") {
    Write-Host "Ключ Groq обычно начинается с gsk_. Проверьте, что скопировали его целиком." -ForegroundColor Yellow
  }
  $remember = Read-Host "Запомнить ключ на этом компьютере, чтобы не вводить снова? (y/n)"
  if ($remember -match "^(y|yes|д|да)$") {
    [Environment]::SetEnvironmentVariable("GROQ_API_KEY", $key, "User")
    Write-Host "Ключ сохранён в переменной GROQ_API_KEY вашей учётной записи Windows."
  }
}

$env:GROQ_API_KEY = "$key".Trim()
# Свой порт, чтобы не путаться с обычным запуском Start-Windows.cmd на 4184.
$env:QADAM_PORT = "4185"
Write-Host ""
Write-Host "Qadam с Groq: http://127.0.0.1:4185 (браузер откроется сам)."
Write-Host "Закройте это окно, когда закончите."
& node (Join-Path $PSScriptRoot "server.mjs") --open
Read-Host "Сервер остановлен. Нажмите Enter, чтобы закрыть окно" | Out-Null
