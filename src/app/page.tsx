'use client';

import NoSsr from '@/components/NoSsr';
import PageContent from './components/PageContent';

export default function Home() {
  return (
    <NoSsr>
      <PageContent />
    </NoSsr>
  );
}
