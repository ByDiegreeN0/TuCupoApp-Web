import { useNavigate } from 'react-router';

/** Goes back; when reached by a direct link, goes to the start. */
export function useGoBack() {
  const navigate = useNavigate();
  return () => {
    // React Router numbers the pages it opens: 0 is the one the person arrived on.
    const { idx = 0 } = (window.history.state ?? {}) as { idx?: number };
    if (idx > 0) void navigate(-1);
    else void navigate('/', { replace: true });
  };
}
