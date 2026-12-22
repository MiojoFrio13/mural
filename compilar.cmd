@echo off
rem Gera o Mural.exe com o compilador que ja vem no Windows. Feche o Mural antes.
cd /d "%~dp0"
"%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /codepage:65001 /target:winexe /platform:x64 /optimize+ /out:Mural.exe /win32manifest:src\mural.manifest /win32icon:src\mural.ico /r:lib\Microsoft.Web.WebView2.Core.dll /r:lib\Microsoft.Web.WebView2.WinForms.dll /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.Web.Extensions.dll /r:System.Security.dll /r:System.Core.dll src\Mural.cs
if errorlevel 1 exit /b 1
copy /y lib\*.dll . >nul
echo Pronto: Mural.exe
