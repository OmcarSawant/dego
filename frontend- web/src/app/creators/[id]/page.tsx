import type { Metadata, ResolvingMetadata } from 'next';
import CreatorProfileClient from '@/components/creator/CreatorProfileClient';

type Props = {
    params: { id: string };
};

export async function generateMetadata(
    { params }: Props,
    parent: ResolvingMetadata
): Promise<Metadata> {
    const { id } = await params;
    const name = id.charAt(0).toUpperCase() + id.slice(1);

    return {
        title: `${name} | DEGO Creator Portfolio`,
        description: `View ${name}'s verified performance metrics, campaign portfolio, and brand collaborations on DEGO.`,
        openGraph: {
            title: `${name} - Professional Creator Profile`,
            description: `Expert in Fitness and Tech with over 125k followers. Verified by DEGO.`,
            images: [`https://api.dicebear.com/7.x/avataaars/svg?seed=${id}`],
        },
    };
}

export default async function PublicCreatorProfilePage({ params }: Props) {
    const resolvedParams = await params;
    return <CreatorProfileClient creatorId={resolvedParams.id} />;
}
