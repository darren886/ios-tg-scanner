cd /d "%~dp0"
if errorlevel 1 exit /b 1

@REM if exist "ios\App\App.xcodeproj\project.pbxproj" goto configure

@REM call npx cap init
@REM if errorlevel 1 exit /b 1

call npx cap add ios --packagemanager CocoaPods
@REM call npx cap add ios
if errorlevel 1 exit /b 1

:configure

@REM 更改 Podfile 中的 iOS 最低版本
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference = 'Stop'; $path = 'ios\App\Podfile'; $content = [IO.File]::ReadAllText($path); $pattern = '(?m)^[ \t]*platform[ \t]+:ios,[ \t]*''[^''\r\n]*''(?=[ \t]*\r?$)'; if (-not [regex]::IsMatch($content, $pattern)) { throw 'iOS platform declaration not found in Podfile.' }; $content = [regex]::Replace($content, $pattern, 'platform :ios, ''16.0'''); $encoding = New-Object System.Text.UTF8Encoding -ArgumentList $false; [IO.File]::WriteAllText($path, $content, $encoding)"
if errorlevel 1 exit /b 1


@REM 在 Info.plist 新增或更新相機權限說明
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference = 'Stop'; $path = 'ios\App\App\Info.plist'; $xml = New-Object System.Xml.XmlDocument; $xml.XmlResolver = $null; $xml.PreserveWhitespace = $true; $xml.Load((Join-Path (Get-Location) $path)); $dict = $xml.SelectSingleNode('/plist/dict'); if (-not $dict) { throw 'Root plist dictionary not found.' }; $keys = @($dict.SelectNodes('./key') | Where-Object { $_.InnerText -eq 'NSCameraUsageDescription' }); if ($keys.Count -gt 1) { throw 'Duplicate root camera permission keys found.' }; $message = (-join ([char[]]@(0x9700,0x8981,0x4f7f,0x7528,0x76f8,0x6a5f,0x6383,0x63cf))) + 'QRCode'; if ($keys.Count -eq 1) { $value = $keys[0].SelectSingleNode('following-sibling::*[1]'); if (-not $value -or $value.Name -ne 'string') { throw 'Root camera permission value must be a string.' }; $value.InnerText = $message } else { $tail = $dict.LastChild; if ($tail -and $tail.NodeType -ne [System.Xml.XmlNodeType]::Whitespace) { $tail = $null }; $key = $xml.CreateElement('key'); $key.InnerText = 'NSCameraUsageDescription'; $value = $xml.CreateElement('string'); $value.InnerText = $message; [void]$dict.InsertBefore($xml.CreateWhitespace([Environment]::NewLine + '        '), $tail); [void]$dict.InsertBefore($key, $tail); [void]$dict.InsertBefore($xml.CreateWhitespace([Environment]::NewLine + '        '), $tail); [void]$dict.InsertBefore($value, $tail) }; $content = $xml.OuterXml; if ($xml.DocumentType -and $xml.DocumentType.InternalSubset -eq '') { $doctype = $xml.DocumentType.OuterXml; if ($doctype.EndsWith('[]>')) { $pos = $content.IndexOf($doctype, [StringComparison]::Ordinal); if ($pos -lt 0) { throw 'Serialized doctype not found.' }; $content = $content.Remove($pos, $doctype.Length).Insert($pos, ($doctype.Substring(0, $doctype.Length - 3) + '>')) } }; $encoding = New-Object System.Text.UTF8Encoding -ArgumentList $false; [IO.File]::WriteAllText($path, $content, $encoding)"
if errorlevel 1 exit /b 1

