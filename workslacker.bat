@echo off
set "WORKSLACKER_ROOT=%~dp0"
set "APP_URL_FILE=file:///%WORKSLACKER_ROOT:\=/%index.html"
set "WORKSLACKER_SELF=%~f0"
cd /d "%TEMP%"

rem check for powershell without starting it, since every start costs time
set "WORKSLACKER_PS=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%WORKSLACKER_PS%" goto fallback

rem if the server script can't run at all, the app still opens straight from its file
start "" "%WORKSLACKER_PS%" -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -Command "try { $raw = [System.IO.File]::ReadAllText($env:WORKSLACKER_SELF); $marker = [char]58 + 'POWERSHELL_CODE'; $psCode = $raw.Substring($raw.IndexOf($marker) + $marker.Length); & ([scriptblock]::Create($psCode)) } catch { Start-Process ($env:WORKSLACKER_ROOT + 'index.html') }"
if errorlevel 1 goto fallback
exit /b 0

:fallback
where chrome >nul 2>&1
if not errorlevel 1 (
  start "" chrome --app="%APP_URL_FILE%" --window-size=1360,860
  exit /b 0
)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
  start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app="%APP_URL_FILE%" --window-size=1360,860
  exit /b 0
)
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
  start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" --app="%APP_URL_FILE%" --window-size=1360,860
  exit /b 0
)
if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" (
  start "" "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" --app="%APP_URL_FILE%" --window-size=1360,860
  exit /b 0
)
where msedge >nul 2>&1
if not errorlevel 1 (
  start "" msedge --app="%APP_URL_FILE%" --window-size=1360,860
  exit /b 0
)
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
  start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app="%APP_URL_FILE%" --window-size=1360,860
  exit /b 0
)
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
  start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --app="%APP_URL_FILE%" --window-size=1360,860
  exit /b 0
)
start "" "%WORKSLACKER_ROOT%index.html"
exit /b 0

:POWERSHELL_CODE
$ErrorActionPreference = "Stop"

$usbRoot = $env:WORKSLACKER_ROOT
if ([string]::IsNullOrWhiteSpace($usbRoot)) {
  $usbRoot = (Get-Location).Path
}
$usbRoot = $usbRoot.TrimEnd("\", "/")

$rootFolder = [System.IO.Path]::GetFullPath($usbRoot + [System.IO.Path]::DirectorySeparatorChar)
$firstPort = 8765
$lastPort = 8785
$portFile = [System.IO.Path]::Combine([System.IO.Path]::GetTempPath(), "workslacker-server.port")
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

# the usual install folders are quick to check. searching the whole PATH is slow, so it only happens if they come up empty.
function Find-AppBrowser {
  $installRoots = @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:LOCALAPPDATA)
  $browsers = @(
    @("Google\Chrome\Application\chrome.exe", "chrome.exe"),
    @("Microsoft\Edge\Application\msedge.exe", "msedge.exe")
  )
  foreach ($browser in $browsers) {
    foreach ($installRoot in $installRoots) {
      if (-not [string]::IsNullOrWhiteSpace($installRoot)) {
        $path = [System.IO.Path]::Combine($installRoot, $browser[0])
        if ([System.IO.File]::Exists($path)) {
          return $path
        }
      }
    }
    $cmd = Get-Command $browser[1] -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($cmd) {
      return $cmd.Path
    }
  }
  return ""
}

function Start-AppWindow {
  param([string]$TargetUrl)

  $browserExe = Find-AppBrowser
  if ($browserExe -ne "") {
    try {
      Start-Process -FilePath $browserExe -ArgumentList "--app=$TargetUrl", "--window-size=1360,860"
      return
    } catch {
    }
  }
  Start-Process -FilePath $TargetUrl
}

# ask windows which ports are in use instead of knocking on all 21
function Get-BusyPorts {
  try {
    $network = [System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties()
    return @($network.GetActiveTcpListeners() | ForEach-Object { $_.Port } |
      Where-Object { $_ -ge $firstPort -and $_ -le $lastPort } | Sort-Object -Unique)
  } catch {
    return @($firstPort..$lastPort)
  }
}

function Test-ExistingServer {
  param([int]$PortToCheck)

  $probe = New-Object System.Net.Sockets.TcpClient
  try {
    $async = $probe.BeginConnect("127.0.0.1", $PortToCheck, $null, $null)
    if (-not $async.AsyncWaitHandle.WaitOne(200, $false)) {
      return $false
    }
    $probe.EndConnect($async)
    $stream = $probe.GetStream()
    $stream.ReadTimeout = 400
    $reqBytes = [System.Text.Encoding]::ASCII.GetBytes("GET /api/ping HTTP/1.1`r`nHost: 127.0.0.1`r`nConnection: close`r`n`r`n")
    $stream.Write($reqBytes, 0, $reqBytes.Length)
    $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::UTF8)
    return $reader.ReadToEnd().EndsWith("`r`n`r`nworkslacker:" + $usbRoot, [System.StringComparison]::OrdinalIgnoreCase)
  } catch {
    return $false
  } finally {
    $probe.Close()
  }
}

function Get-SavedPort {
  try {
    return [int][System.IO.File]::ReadAllLines($portFile)[0]
  } catch {
    return 0
  }
}

# headers and body go out together, as one block of bytes
function New-HttpResponse {
  param([string]$Status, [string]$ContentType, [byte[]]$Body, [switch]$AnyOrigin)

  # advisors-config.js holds the same settings, and without this any site could load it with a script tag
  $accessHeaders = "Cross-Origin-Resource-Policy: same-origin`r`n"
  if ($AnyOrigin) {
    $accessHeaders = "Access-Control-Allow-Origin: *`r`n" +
      "Access-Control-Allow-Methods: GET, OPTIONS`r`n" +
      "Access-Control-Allow-Headers: Content-Type`r`n"
  }
  $headerBytes = [System.Text.Encoding]::ASCII.GetBytes("HTTP/1.1 $Status`r`n" +
    "Content-Type: $ContentType`r`n" +
    "Content-Length: $($Body.Length)`r`n" +
    "Cache-Control: no-store`r`n" +
    $accessHeaders +
    "Connection: close`r`n`r`n")
  $response = New-Object byte[] ($headerBytes.Length + $Body.Length)
  [System.Buffer]::BlockCopy($headerBytes, 0, $response, 0, $headerBytes.Length)
  [System.Buffer]::BlockCopy($Body, 0, $response, $headerBytes.Length, $Body.Length)
  return ,$response
}

function New-TextResponse {
  param([string]$Status, [string]$Text, [string]$ContentType = "text/plain; charset=utf-8", [switch]$AnyOrigin)
  return ,(New-HttpResponse -Status $Status -ContentType $ContentType -Body $utf8NoBom.GetBytes($Text) -AnyOrigin:$AnyOrigin)
}

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css" = "text/css; charset=utf-8"
  ".js" = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".png" = "image/png"
  ".jpg" = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".svg" = "image/svg+xml"
  ".ico" = "image/x-icon"
}
$fileCache = @{}

# files stay in memory and are only read from the usb drive again after they change.
# nothing outside the app folder is ever served, whatever the address says.
function Get-FileResponse {
  param([string]$RelativePath)

  try {
    $file = New-Object System.IO.FileInfo($usbRoot + [System.IO.Path]::DirectorySeparatorChar + $RelativePath)
    $isInside = $file.FullName.StartsWith($rootFolder, [System.StringComparison]::OrdinalIgnoreCase)
    if (-not $isInside -or -not $file.Exists) {
      return $null
    }
    $cached = $fileCache[$file.FullName]
    if ($null -eq $cached -or $cached.Changed -ne $file.LastWriteTimeUtc -or $cached.Size -ne $file.Length) {
      $contentType = $mimeTypes[$file.Extension.ToLowerInvariant()]
      if (-not $contentType) {
        $contentType = "application/octet-stream"
      }
      $cached = @{
        Changed = $file.LastWriteTimeUtc
        Size = $file.Length
        Response = New-HttpResponse -Status "200 OK" -ContentType $contentType -Body ([System.IO.File]::ReadAllBytes($file.FullName))
      }
      $fileCache[$file.FullName] = $cached
    }
    return ,$cached.Response
  } catch {
    return $null
  }
}

function Save-PortableConfig {
  param([string]$JsonPayload)

  $parsed = $JsonPayload | ConvertFrom-Json
  $cleanJson = $parsed | ConvertTo-Json -Depth 10
  $jsonPath = [System.IO.Path]::Combine($usbRoot, "advisors.json")
  $jsPath = [System.IO.Path]::Combine($usbRoot, "advisors-config.js")
  [System.IO.File]::WriteAllText($jsonPath, $cleanJson + "`r`n", $utf8NoBom)
  $jsBody = "// portable usb config loaded directly when double-clicking index.html over file://`r`n" +
    "window.USB_SAVED_CONFIG = " + $cleanJson + ";`r`n"
  [System.IO.File]::WriteAllText($jsPath, $jsBody, $utf8NoBom)
}

# any website open in the browser can send requests here, so check who is asking.
# a host name that isn't ours means another site pointed its own domain at this pc.
# an origin that isn't ours means the page asking for the config, or saving it, belongs to another site.
function Test-RequestAllowed {
  param([string]$Header, [string]$Path)

  if ($Header -notmatch "(?im)^host:[ \t]*(127\.0\.0\.1|localhost)(:\d+)?[ \t]*\r?$") {
    return $false
  }
  if ($Path -eq "/api/config" -and $Header -match "(?im)^origin:(?![ \t]*http://(127\.0\.0\.1|localhost):$activePort[ \t]*\r?$)") {
    return $false
  }
  return $true
}

function Get-Response {
  param([string]$Method, [string]$Path, [string]$Header, [string]$Body)

  if (-not (Test-RequestAllowed -Header $Header -Path $Path)) {
    return ,(New-TextResponse -Status "403 Forbidden" -Text "403 forbidden")
  }
  # open-workslacker.html looks for the server from a file:// page, so ping is the one answer other origins may read
  $isPing = $Path -eq "/api/ping"
  if ($Method -eq "OPTIONS") {
    return ,(New-TextResponse -Status "204 No Content" -Text "" -AnyOrigin:$isPing)
  }
  if ($isPing) {
    return ,(New-TextResponse -Status "200 OK" -Text ("workslacker:" + $usbRoot) -AnyOrigin)
  }
  if ($Path -eq "/api/config" -and $Method -eq "GET") {
    $response = Get-FileResponse -RelativePath "advisors.json"
    if ($null -eq $response) {
      $response = New-TextResponse -Status "200 OK" -Text "{}" -ContentType "application/json; charset=utf-8"
    }
    return ,$response
  }
  if ($Path -eq "/api/config" -and $Method -eq "POST") {
    try {
      Save-PortableConfig -JsonPayload $Body
      return ,(New-TextResponse -Status "200 OK" -Text '{"status":"saved"}' -ContentType "application/json; charset=utf-8")
    } catch {
      return ,(New-TextResponse -Status "400 Bad Request" -Text '{"error":"invalid json config"}' -ContentType "application/json; charset=utf-8")
    }
  }
  if ($Path.Contains("..")) {
    return ,(New-TextResponse -Status "403 Forbidden" -Text "403 forbidden")
  }

  $relativePath = $Path.TrimStart("/", "\")
  if ($relativePath -eq "") {
    $relativePath = "index.html"
  }
  $response = Get-FileResponse -RelativePath $relativePath
  if ($null -eq $response) {
    $response = New-TextResponse -Status "404 Not Found" -Text "404 not found"
  }
  return ,$response
}

# add whatever just arrived to this connection. returns true once the whole request is here.
function Read-RequestBytes {
  param($Connection)

  if ($Connection.Count -eq $Connection.Buffer.Length) {
    $bigger = New-Object byte[] ($Connection.Buffer.Length * 4)
    [System.Buffer]::BlockCopy($Connection.Buffer, 0, $bigger, 0, $Connection.Count)
    $Connection.Buffer = $bigger
  }
  $received = $Connection.Socket.Receive($Connection.Buffer, $Connection.Count, $Connection.Buffer.Length - $Connection.Count, [System.Net.Sockets.SocketFlags]::None)
  if ($received -le 0) {
    throw "the browser closed this connection"
  }
  # only the new bytes need searching, plus 3 in case the blank line arrived in two pieces
  $searchFrom = [Math]::Max(0, $Connection.Count - 3)
  $Connection.Count += $received
  $Connection.LastActive = [DateTime]::UtcNow

  if ($Connection.BodyStart -lt 0) {
    $newText = [System.Text.Encoding]::ASCII.GetString($Connection.Buffer, $searchFrom, $Connection.Count - $searchFrom)
    $blankLine = $newText.IndexOf("`r`n`r`n", [System.StringComparison]::Ordinal)
    if ($blankLine -lt 0) {
      if ($Connection.Count -gt 65536) {
        throw "the request headers are too long"
      }
      return $false
    }
    $Connection.BodyStart = $searchFrom + $blankLine + 4
    $Connection.Header = [System.Text.Encoding]::ASCII.GetString($Connection.Buffer, 0, $Connection.BodyStart)
    if ($Connection.Header -match "(?im)^content-length:[ \t]*(\d{1,8})[ \t]*\r?$") {
      $Connection.BodyLength = [int]$Matches[1]
    }
    if ($Connection.BodyLength -gt 16777216) {
      throw "the request is too large"
    }
  }
  return $Connection.Count -ge ($Connection.BodyStart + $Connection.BodyLength)
}

function Send-Response {
  param($Connection)

  $requestLine = $Connection.Header.Substring(0, $Connection.Header.IndexOf("`r`n")).Split(" ")
  if ($requestLine.Length -lt 2) {
    return
  }
  $path = $requestLine[1].Split([char]63)[0]
  $body = [System.Text.Encoding]::UTF8.GetString($Connection.Buffer, $Connection.BodyStart, $Connection.BodyLength)
  $response = Get-Response -Method $requestLine[0].ToUpperInvariant() -Path $path -Header $Connection.Header -Body $body
  [void]$Connection.Socket.Send($response)
  $Connection.Socket.Shutdown([System.Net.Sockets.SocketShutdown]::Send)
}

# already running: try the port from last time first, then any other busy one
$busyPorts = @(Get-BusyPorts)
$savedPort = Get-SavedPort
$portsToTry = @($busyPorts | Where-Object { $_ -eq $savedPort }) + @($busyPorts | Where-Object { $_ -ne $savedPort })
foreach ($port in $portsToTry) {
  if (Test-ExistingServer -PortToCheck $port) {
    Start-AppWindow -TargetUrl "http://127.0.0.1:$port/"
    exit 0
  }
}

$listener = $null
$activePort = 0
foreach ($port in ($firstPort..$lastPort)) {
  try {
    $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $port)
    $listener.Start()
    $activePort = $port
    break
  } catch {
    $listener = $null
  }
}

if ($null -eq $listener) {
  Start-AppWindow -TargetUrl ("file:///" + ($usbRoot -replace "\\", "/") + "/index.html")
  exit 0
}

try {
  [System.IO.File]::WriteAllLines($portFile, [string[]]@("$activePort", "$PID"))
} catch {
}
Start-AppWindow -TargetUrl "http://127.0.0.1:$activePort/"

# load the app's files while the browser is still opening
foreach ($name in @("index.html", "style.css", "advisors-config.js", "app.js")) {
  [void](Get-FileResponse -RelativePath $name)
}

# chrome opens spare connections that may never send anything, so only read from ones that have data waiting
$connections = @{}
try {
  while ($true) {
    $ready = New-Object System.Collections.ArrayList
    [void]$ready.Add($listener.Server)
    foreach ($socket in $connections.Keys) {
      [void]$ready.Add($socket)
    }
    $waitMicroseconds = -1
    if ($connections.Count -gt 0) {
      $waitMicroseconds = 5000000
    }
    [System.Net.Sockets.Socket]::Select($ready, $null, $null, $waitMicroseconds)

    foreach ($socket in $ready) {
      if ($socket -eq $listener.Server) {
        try {
          $accepted = $listener.AcceptSocket()
          $accepted.NoDelay = $true
          $accepted.SendTimeout = 5000
          $connections[$accepted] = @{
            Socket = $accepted
            Buffer = New-Object byte[] 8192
            Count = 0
            Header = ""
            BodyStart = -1
            BodyLength = 0
            LastActive = [DateTime]::UtcNow
          }
        } catch {
        }
        continue
      }
      $isDone = $true
      try {
        $isDone = Read-RequestBytes -Connection $connections[$socket]
        if ($isDone) {
          Send-Response -Connection $connections[$socket]
        }
      } catch {
        $isDone = $true
      }
      if ($isDone) {
        $connections.Remove($socket)
        $socket.Close()
      }
    }

    $oldest = [DateTime]::UtcNow.AddSeconds(-20)
    foreach ($socket in @($connections.Keys)) {
      if ($connections[$socket].LastActive -lt $oldest) {
        $connections.Remove($socket)
        $socket.Close()
      }
    }
  }
} finally {
  $listener.Stop()
  try {
    if ([System.IO.File]::ReadAllLines($portFile)[1] -eq "$PID") {
      [System.IO.File]::Delete($portFile)
    }
  } catch {
  }
}
