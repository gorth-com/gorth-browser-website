# TanStack Start SSR và Vercel

Ứng dụng sử dụng TanStack Start cho SSR và server routes. Nitro chỉ làm adapter triển khai, cấu hình ngay trong `vite.config.ts`; không còn `nitro.config.ts`.

## Chạy và triển khai

- `pnpm dev`: chạy giao diện SSR và endpoint trên cùng Vite server.
- `pnpm build`: tạo Node server tại `.output/server/index.mjs`.
- `node .output/server/index.mjs`: chạy bản Node đã build.
- Vercel sử dụng framework `tanstack-start` trong `vercel.json`, Nitro tạo `.vercel/output`; Node 24 được chọn qua `engines.node: "24.x"` trong `package.json`.
- Giữ nguyên cấu hình môi trường, client ID, callback và cookie hiện tại trên Vercel. Việc thay framework không yêu cầu đăng ký OAuth client mới.

## Cấu trúc

- `routes/`: file routes giao diện và endpoint; URL được giữ nguyên, không thêm tiền tố `/api`.
- `routes/__root.tsx`: tài liệu HTML SSR, metadata, CSS, font và script hydrate.
- `app/router.tsx`, `app/start.ts`: router và middleware; dùng client/server entry mặc định của TanStack Start.
- `app/routeTree.gen.ts`: tự sinh, không sửa tay.
- Controller, service và xác thực tiếp tục nằm ở tầng hiện tại. Middleware xác thực được gắn trực tiếp trên endpoint bảo vệ.

Endpoint nằm trong thư mục theo URL, handler gốc dùng `index.ts`. Không dùng dấu gạch dưới để tách route. Root dùng vị trí mặc định `routes/__root.tsx`, không cấu hình virtual route; tham số động dùng `$id`, catch-all dùng `$`. Dấu chấm trong `robots.txt` và `sitemap.xml` được escape theo quy tắc TanStack Router.

Các trang dùng `pages/<đường dẫn>/index.tsx`, không nhóm bằng `()`. Layout nằm trong `layouts/`, và được gắn qua `route.tsx` tại các nhánh URL cần bảo vệ.

`docs/templates/index.html` được giữ theo yêu cầu, làm template tham khảo; tài liệu đang phục vụ được render từ `routes/__root.tsx`. Template không được đưa vào artifact production để tránh che SSR. Tài nguyên tĩnh nằm trong `public`, vẫn được phục vụ từ URL gốc như `/icon.svg`.

React dùng externalization mặc định của Vite, được trace cùng React DOM để các thành phần dùng `createRequire` trong primitive và renderer SSR sử dụng cùng một React runtime.

## Kiểm tra

Chạy `pnpm typecheck`, `pnpm lint`, `pnpm test`. Vitest kiểm tra endpoint, method/HEAD/OPTIONS, cookie, PKCE, OAuth callback, native session, Vite dev SSR và artifact Node/Vercel bằng HTTP thực tế. Các bài auth dùng SSO fixture cục bộ; không thay thế kiểm tra đăng nhập thực tế sau khi deploy với domain và cấu hình production.

Tài liệu: https://vercel.com/kb/guide/deploy-a-tanstack-start-app-to-vercel
