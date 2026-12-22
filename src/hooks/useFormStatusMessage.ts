import { useCallback, useEffect, useRef, useState } from "react";

/** A status message for a form, kept safe from updates after the form has gone. */
export function useFormStatusMessage(): readonly [string, (message: string) => void] {
  const [message, setMessage] = useState("");
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const say = useCallback((next: string) => {
    if (mounted.current) setMessage(next);
  }, []);
  return [message, say] as const;
}
