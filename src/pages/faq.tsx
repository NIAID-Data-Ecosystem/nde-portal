import { useRouter } from 'next/router';
import { useEffect } from 'react';

/**
 * The FAQ lives in the Knowledge Center. This route only redirects there, so
 * old `/faq` links keep working.
 */
const FrequentlyAsked = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace('/knowledge-center/frequently-asked-questions');
  }, [router]);

  return null;
};

export default FrequentlyAsked;
