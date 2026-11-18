import { useEffect } from 'react';

export default function usePageTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} — Green Hilton Hotel` : 'Green Hilton Hotel — Shangla Top';
    return () => {
      document.title = previous;
    };
  }, [title]);
}
