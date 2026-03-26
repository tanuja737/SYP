/**
 * Get full image URL from relative path
 * Converts /uploads/filename to http://localhost:3001/uploads/filename
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;

  // If it's already a full URL, return as-is
  if (imagePath.startsWith('http')) {
    return imagePath;
  }

  // If it's a relative path, prepend the backend base URL
  if (imagePath.startsWith('/uploads/')) {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
    // Remove /api from the end to get the base URL
    const baseUrl = apiUrl.replace('/api', '');
    return `${baseUrl}${imagePath}`;
  }

  return imagePath;
};
