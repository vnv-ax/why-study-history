/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  // GitHub Pages отдаёт проект по пути /<имя-репозитория>/,
  // поэтому все абсолютные пути к ресурсам должны начинаться с этого префикса.
  basePath: '/why-study-history',
  images: { unoptimized: true },
  devIndicators: false,
};

export default nextConfig;
