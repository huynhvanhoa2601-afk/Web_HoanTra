@echo off
title Khoi chay Web Hoan Tien Shopee Affiliate
echo Dang khoi dong he thong...

:: 1. Run Backend API
echo Dang chay Backend API o cong 5089...
start "Backend API" cmd /k "cd backend && dotnet run --launch-profile http"

:: 2. Run Frontend Dev Server
echo Dang chay Frontend o cong 5173...
start "Frontend Client" cmd /k "cd frontend && set PATH=d:\Web_HoanTra\bin\node;%%PATH%% && npm.cmd run dev"

:: 3. Wait for servers to initialize
timeout /t 5 /nobreak >null

:: 4. Open browser
echo Dang mo trinh duyet...
start http://localhost:5173
start http://localhost:5089/scalar/v1

echo.
echo He thong da khoi chay xong!
echo - Giao dien Khach hang: http://localhost:5173
echo - Tai lieu API Docs: http://localhost:5089/scalar/v1
echo.
pause
