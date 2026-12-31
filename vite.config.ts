import tailwind from "@tailwindcss/vite";
export default {
  plugins: [tailwind()],
  server: { port: 1420, strictPort: true },
};
