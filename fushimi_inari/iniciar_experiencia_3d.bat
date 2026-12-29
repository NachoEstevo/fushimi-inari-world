@echo off
title Fushimi Inari - Mundo integrado
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start_geography.ps1" -NoBrowser
if errorlevel 1 (
  pause
  exit /b 1
)
start "" "http://127.0.0.1:8420/integrated-world/index.html"

rem SPDX-License-Identifier: CPAL-1.0
rem The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
rem "License"); you may not use this file except in compliance with the License. You may obtain a copy
rem of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
rem is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
rem use of software over a computer network and provide for limited attribution for the Original
rem Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
rem Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
rem KIND, either express or implied. See the License for the specific language governing rights and
rem limitations under the License.
rem The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
rem Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
rem Estevo. All Rights Reserved.
