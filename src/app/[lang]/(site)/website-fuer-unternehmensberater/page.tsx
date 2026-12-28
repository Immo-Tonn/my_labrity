import type { Metadata } from 'next';

import { generateIndustryMetadata, IndustryPage } from '@/utils/industryPage';

type PageParams = { lang: string };

export async function generateMetadata(props: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const params = await props.params;
  return generateIndustryMetadata('unternehmensberater', params);
}

export default async function Page(props: { params: Promise<PageParams> }) {
  const params = await props.params;
  return <IndustryPage slug="unternehmensberater" params={params} />;
}
