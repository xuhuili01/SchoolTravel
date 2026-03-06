@echo off
chcp 65001 >nul
REM 通过环境变量指定账号密码（可选）：
REM   set MYSQL_USER=root
REM   set MYSQL_DB=campus_tour
REM   set MYSQL_PASSWORD=your_password
set "MYSQL_USER=%MYSQL_USER%"
set "MYSQL_DB=%MYSQL_DB%"
if "%MYSQL_USER%"=="" set "MYSQL_USER=root"
if "%MYSQL_DB%"=="" set "MYSQL_DB=campus_tour"

if not "%MYSQL_PASSWORD%"=="" (
    mysql -u "%MYSQL_USER%" -p%MYSQL_PASSWORD% "%MYSQL_DB%" < "%~dp0temp_schema.sql"
) else (
    mysql -u "%MYSQL_USER%" -p "%MYSQL_DB%" < "%~dp0temp_schema.sql"
)
if %errorlevel% equ 0 (
    echo 数据库表创建成功！
) else (
    echo 数据库表创建失败！
)
pause

