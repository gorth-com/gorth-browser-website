# TanStack Start SSR và Vercel

Nitro chạy chung TanStack Start cho SSR và Hono cho API. Entry SSR được khai báo trong `vite.config.ts` và trỏ đến `app/server.ts` ở cả dev lẫn khi build.

## Chạy và triển khai

- `bun run dev` chạy giao diện SSR và API trên cùng một cổng.
- `bun run build` tạo Node server tại `.output/server/index.mjs`.
- `node .output/server/index.mjs`: chạy bản Node đã build.
- Vercel dùng framework `tanstack-start` trong `vercel.json`. Nitro tạo `.vercel/output` và đọc runtime Node từ `engines.node: "26.x"` trong `package.json`.
- Giữ nguyên cấu hình môi trường, client ID, callback và cookie hiện tại trên Vercel. Việc thay framework không yêu cầu đăng ký OAuth client mới.

## Cấu trúc

- `routes/` chứa route giao diện theo thư mục và các Hono router `-<domain>.ts`. URL API giữ nguyên.
- `routes/__root.tsx`: tài liệu HTML SSR, metadata, CSS, font và script hydrate.
- `app/server.ts` chuyển request API vào Hono và request trang vào TanStack Start. `app/router.tsx` và `app/start.ts` cấu hình router và middleware của Start.
- `app/routeTree.gen.ts`: tự sinh, không sửa tay.
- Controller, service và xác thực tiếp tục nằm ở tầng hiện tại. Middleware xác thực được gắn trực tiếp trên endpoint bảo vệ.

Hono khai báo tham số API bằng `:id`. TanStack Start dùng `$id` cho trang động. Các module HTTP dùng chung nằm trong `modules/principle/`, còn tích hợp Better Auth nằm trong `modules/structure/`.

Các trang dùng `pages/<đường dẫn>/index.tsx`, không nhóm bằng `()`. Layout nằm trong `layouts/`, và được gắn qua `route.tsx` tại các nhánh URL cần bảo vệ.

`docs/templates/index.html` được giữ theo yêu cầu, làm template tham khảo; tài liệu đang phục vụ được render từ `routes/__root.tsx`. Template không được đưa vào artifact production để tránh che SSR. Tài nguyên tĩnh nằm trong `public`, vẫn được phục vụ từ URL gốc như `/icon.svg`.

React dùng externalization mặc định của Vite, được trace cùng React DOM để các thành phần dùng `createRequire` trong primitive và renderer SSR sử dụng cùng một React runtime.

## Kiểm tra

Chạy `bun run typecheck`, `bun run lint` và `bun run test`. Vitest kiểm tra API, HEAD/OPTIONS, cookie, PKCE, OAuth callback, session, SSR ở dev và bundle Node/Vercel. Các bài auth chạy với SSO fixture cục bộ.

Tài liệu: https://vercel.com/kb/guide/deploy-a-tanstack-start-app-to-vercel
