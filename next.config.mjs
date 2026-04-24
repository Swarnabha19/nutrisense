/** @type {import('next').NextConfig} */
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const nextConfig = {
  webpack: (config, { isServer }) => {
    config.resolve.alias['firebase/firestore'] = path.resolve(__dirname, 'src/lib/db.ts');
    return config;
  },
};

export default nextConfig;
