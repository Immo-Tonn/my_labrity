import type { Metadata } from 'next';

import { generateIndustryMetadata, IndustryPage } from '@/utils/industryPage';

type PageParams = { lang: string };

export function generateMetadata({
  params,
}: {
  params: PageParams;
}): Promise<Metadata> {
  return generateIndustryMetadata('fahrzeugaufbereitung', params);
}

export default function Page({ params }: { params: PageParams }) {
  return <IndustryPage slug="fahrzeugaufbereitung" params={params} />;
}
