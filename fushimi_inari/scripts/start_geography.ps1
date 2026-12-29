param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$viewerUrl = 'http://127.0.0.1:8420/geography/index.html'
$listener = Get-NetTCPConnection -LocalPort 8420 -State Listen -ErrorAction SilentlyContinue
if (-not $listener) {
    $pythonExe = (Get-Command python.exe -ErrorAction Stop).Source
    $logDir = Join-Path $projectRoot 'outputs/geography'
    New-Item -ItemType Directory -Force -Path $logDir | Out-Null
    $serverArgs = @('-m', 'http.server', '8420', '--bind', '127.0.0.1', '--directory', "`"$projectRoot`"")
    Start-Process -FilePath $pythonExe -ArgumentList $serverArgs -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $logDir 'server.stdout.log') `
        -RedirectStandardError (Join-Path $logDir 'server.stderr.log') | Out-Null
}
for ($attempt = 0; $attempt -lt 20; $attempt++) {
    try {
        $response = Invoke-WebRequest -Uri $viewerUrl -UseBasicParsing -TimeoutSec 2
        if ($response.Content -notmatch 'geo|Territorio') { throw 'Otro servicio ocupa el puerto 8420.' }
        if (-not $NoBrowser) { Start-Process $viewerUrl }
        exit 0
    } catch {
        if ($attempt -eq 19) { throw "No se pudo abrir el visor en el puerto 8420. $($_.Exception.Message)" }
        Start-Sleep -Milliseconds 250
    }
}

# SPDX-License-Identifier: CPAL-1.0
# The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
# "License"); you may not use this file except in compliance with the License. You may obtain a copy
# of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
# is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
# use of software over a computer network and provide for limited attribution for the Original
# Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
# Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
# KIND, either express or implied. See the License for the specific language governing rights and
# limitations under the License.
# The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
# Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
# Estevo. All Rights Reserved.
