import { Helmet } from 'react-helmet-async';

interface MetaTagsProps {
    title?: string;
    description?: string;
    image?: string;
    url?: string;
}

const MetaTags = ({
    title = 'PetFinder - Adote ou Encontre seu Pet',
    description = 'Ajude pets perdidos a encontrarem seus lares ou adote um novo amigo. O melhor lugar para conectar pets e pessoas.',
    image = '/og-image.png', // Assuming you have a default OG image
    url = window.location.href,
}: MetaTagsProps) => {
    const fullTitle = title === 'PetFinder - Adote ou Encontre seu Pet' ? title : `${title} | PetFinder`;

    return (
        <Helmet>
            {/* Standard */}
            <title>{fullTitle}</title>
            <meta name="description" content={description} />

            {/* Open Graph / Facebook */}
            <meta property="og:type" content="website" />
            <meta property="og:url" content={url} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={image} />

            {/* Twitter */}
            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content={url} />
            <meta property="twitter:title" content={fullTitle} />
            <meta property="twitter:description" content={description} />
            <meta property="twitter:image" content={image} />
        </Helmet>
    );
};

export default MetaTags;
