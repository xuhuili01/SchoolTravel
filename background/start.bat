@echo off
chcp 65001 >nul
echo 正在启动校园导览后端服务...
echo.
cd /d %~dp0
REM 可选：从 .env 加载本地环境变量（不要提交真实密钥）
if exist ".env" (
  for /f "usebackq tokens=1* delims==" %%A in (".env") do (
    if not "%%A"=="" (
      if /i not "%%A"=="REM" (
        set "%%A=%%B"
      )
    )
  )
)
mvn spring-boot:run
pause


