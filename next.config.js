/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: false,
    output: 'standalone',
    async redirects() {
        return [
            {
                source: '/apps/mail',
                destination: '/apps/mail/inbox',
                permanent: true
            },
            {
                source: '/',
                destination: '/auth/login',
                permanent: true
            }
        ];
    }
};

module.exports = nextConfig;
