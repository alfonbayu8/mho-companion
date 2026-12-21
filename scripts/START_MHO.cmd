@echo off
setlocal
cd /d "%~dp0"
title MHO Companion - Personal Alpha
echo MHO Companion membutuhkan Python 3 yang sudah terpasang, tanpa paket tambahan.
echo Tidak ada instalasi atau perubahan pengaturan keamanan.
where py.exe >nul 2>&1
if not errorlevel 1 (
    rem Query installed runtimes first to avoid automatic installation.
    py -0p 2>nul | findstr /R /C:"-V:3\." /C:"-3\." >nul
    if not errorlevel 1 (
        py -3 -c "import sys;assert sys.version_info >= (3,8)" >nul 2>&1
        if not errorlevel 1 goto use_py
    )
)
rem Skip Windows Store execution aliases and try only an already installed executable.
for /f "delims=" %%P in ('where python.exe 2^>nul') do (
    echo "%%P" | findstr /I /L /C:"WindowsApps" >nul
    if errorlevel 1 (
        "%%P" -c "import sys;assert sys.version_info >= (3,8)" >nul 2>&1
        if not errorlevel 1 (
            "%%P" "%~dp0preview-local.py"
            goto done
        )
    )
)
echo.
echo Python 3.8+ belum ditemukan. Jangan instal di laptop kerja tanpa izin.
echo Beri tahu Miku untuk menentukan cara lain.
pause
exit /b 1

:use_py
py -3 "%~dp0preview-local.py"
goto done

:done
if errorlevel 1 pause
endlocal
