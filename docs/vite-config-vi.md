# Vite config sau tối ưu

Hai website dùng cùng cấu hình. Đã bỏ router.tmpDir, client.entry, server.entry, server.build.inlineCss, nitro.publicAssets, nitro.vercel, css.postcss, publicDir, cacheDir, ssr.external và alias server-only.

- Client/server entry dùng mặc định của TanStack Start. Client mặc định có React StrictMode trong dev.
- Tailwind sử dụng @tailwindcss/vite thay PostCSS inline.
- HTML tham khảo chuyển sang docs/templates/index.html; public/ chỉ chứa tài nguyên tĩnh, URL /icon.svg được giữ.
- Marker server-only dùng @tanstack/react-start/server-only, được import protection của Start nhận diện.
- Generator dùng cache mặc định .tanstack/tmp, đã bỏ qua trong Git.
- Build dùng output mặc định: .output cho Node, .vercel/output cho Vercel.
- Chỉ các bài kiểm tra đặt cache tạm vào .vite để không ghi vào node_modules; cấu hình production không có override cache/build directory.

## Phần còn lại

| Cấu hình | Lý do giữ |
| --- | --- |
| srcDirectory: "." | Source tại root, không thêm src/ |
| start.entry | Middleware ứng dụng tại app/start.ts |
| router.entry | Router tại app/router.tsx |
| router.routesDirectory | Routes tại routes/ |
| router.generatedRouteTree | Giữ file sinh tự động trong app/ |
| nitro.traceDeps | Đưa React/React DOM vào artifact server, dùng cùng runtime với primitive |
| envPrefix | Chỉ expose biến public đã cho phép |
| ssr.noExternal | Bundle primitive và dependency CSS cần thiết |
| resolve.alias @ | Giữ import @/... hiện tại |
| resolve.dedupe | Hạn chế React/React DOM/Router bị resolve thành nhiều bản |
| resolve.tsconfigPaths | Resolve đường dẫn từ tsconfig |

## Runtime Vercel

Không đặt functions.runtime: nodejs24.x trong vercel.json. Trường runtime ở đó dành cho package runtime, không phải phiên bản Node tích hợp. Node được chọn bằng package.json engines.node: "24.x"; vercel.json chỉ khai báo framework: tanstack-start. Nitro tạo .vc-config.json với runtime tương ứng của tiến trình build. Các test đọc artifact và kiểm tra nodejs24.x.

Tài liệu: https://vercel.com/docs/functions/runtimes/node-js/node-js-versions và https://tanstack.com/start/latest/docs/framework/react/guide/import-protection
