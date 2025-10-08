/**
 * Enhanced Content Hook - Smart Video/Image Detection
 * Makes it super easy to use Pexels API with automatic content type detection
 */

import { useState, useEffect } from 'react';
import { analyzeContent, ContentInfo } from '../utils/pexelsApi';

export interface UseContentResult {
  content: ContentInfo | null;
  loading: boolean;
  error: string | null;
  isVideo: boolean;
  isImage: boolean;
  url: string | null;
  thumbnailUrl: string | null;
}

/**
 * Hook to automatically detect and load content (video or image) from Pexels or direct URLs
 * 
 * @param identifier - Can be:
 *   - Pexels video ID (number): 6118045
 *   - Pexels photo ID (number): 1234567
 *   - Direct video URL: "https://example.com/video.mp4"
 *   - Direct image URL: "https://example.com/image.jpg"
 *   - Pexels URL: "https://www.pexels.com/video/6118045/"
 */
export const useContent = (identifier: string | number | null): UseContentResult => {
  const [content, setContent] = useState<ContentInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!identifier) {
      setContent(null);
      setLoading(false);
      setError(null);
      return;
    }

    const loadContent = async () => {
      setLoading(true);
      setError(null);

      try {
        const contentInfo = await analyzeContent(identifier);
        setContent(contentInfo);
        console.log(`✅ Content loaded:`, contentInfo.type, contentInfo.source, contentInfo.url);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load content';
        setError(errorMessage);
        console.error('❌ Content loading failed:', errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, [identifier]);

  return {
    content,
    loading,
    error,
    isVideo: content?.type === 'video',
    isImage: content?.type === 'image',
    url: content?.url || null,
    thumbnailUrl: content?.thumbnailUrl || null,
  };
};

/**
 * Hook for batch loading multiple content items
 */
export const useMultipleContent = (identifiers: (string | number)[]): {
  contents: (ContentInfo | null)[];
  loading: boolean;
  errors: (string | null)[];
} => {
  const [contents, setContents] = useState<(ContentInfo | null)[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<(string | null)[]>([]);

  useEffect(() => {
    if (identifiers.length === 0) {
      setContents([]);
      setErrors([]);
      setLoading(false);
      return;
    }

    const loadAllContent = async () => {
      setLoading(true);
      const results: (ContentInfo | null)[] = [];
      const errorList: (string | null)[] = [];

      for (const identifier of identifiers) {
        try {
          const contentInfo = await analyzeContent(identifier);
          results.push(contentInfo);
          errorList.push(null);
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'Failed to load content';
          results.push(null);
          errorList.push(errorMessage);
        }
      }

      setContents(results);
      setErrors(errorList);
      setLoading(false);
    };

    loadAllContent();
  }, [JSON.stringify(identifiers)]);

  return {
    contents,
    loading,
    errors,
  };
};
