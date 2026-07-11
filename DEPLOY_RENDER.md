# Deploy lên Render

## 1. Backend API

Tạo **Web Service** từ GitHub repository, chọn **Docker** và Dockerfile tại `Dockerfile`.

Thiết lập các biến môi trường:

```text
ASPNETCORE_ENVIRONMENT=Production
Jwt__Key=<chuỗi-ngẫu-nhiên-dài-tối-thiểu-32-ký-tự>
Jwt__Issuer=WebHoanTraApi
Jwt__Audience=WebHoanTraClient
Cors__AllowedOrigins__0=https://<ten-frontend>.onrender.com
ConnectionStrings__DefaultConnection=Data Source=/var/data/webhoantra.db
```

Thiết lập Health Check Path là `/health`. Nếu tiếp tục dùng SQLite, gắn Persistent Disk tại `/var/data`; không dùng gói Free vì dữ liệu SQLite sẽ không được giữ sau khi service khởi động lại.

## 2. Frontend

Tạo **Static Site** từ cùng repository:

```text
Root Directory: frontend
Build Command: npm ci && npm run build
Publish Directory: dist
VITE_API_URL=https://<ten-api>.onrender.com/api
```

Sau khi có URL frontend, quay lại biến `Cors__AllowedOrigins__0` của backend, nhập URL frontend chính xác rồi redeploy backend.
