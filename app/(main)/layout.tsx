import { Metadata } from 'next';
import Layout from '../../layout/layout';
import Logo from '../../public/layout/images/logo/aticLogo.png';

interface MainLayoutProps {
    children: React.ReactNode;
}
export const metadata: Metadata = {
    title: 'IDMS - Intelligent Document Management System',
    description: 'The Intelligent Document Management System.',
    robots: { index: false, follow: false },
    viewport: { initialScale: 1, width: 'device-width' },
    openGraph: {
        type: 'website',
        title: 'IDMS - Intelligent Document Management System',
        url: 'https://avalon.primereact.org/',
        description: 'The Intelligent Document Management System.',
        images: ['https://www.primefaces.org/static/social/avalon-react.png'],
        ttl: 604800
    },
    icons: {
        icon: '/layout/images/logo/aticLogo.png'
    }
};

export default function MainLayout({ children }: MainLayoutProps) {
    return <Layout>{children}</Layout>;
}
