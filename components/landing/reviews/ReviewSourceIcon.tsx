type ReviewSourceIconProps = {
  source: string;
};

export default function ReviewSourceIcon({ source }: ReviewSourceIconProps) {
  const normalized = source.toLowerCase();

  if (normalized.includes("telegram")) {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
        <path d="M21.8 4.6a1.2 1.2 0 0 0-1.4-.2L3.7 11.7c-.8.3-.7 1.4.1 1.6l3.9 1.3 1.5 4.4c.3.7 1.2.8 1.6.2l2.2-3.1 4.5 3.3c.6.4 1.4 0 1.5-.8L22 5.8a1.2 1.2 0 0 0-.2-1.2ZM9.1 14.1l8.1-6.2-6.3 7.7-.2 2-1.2-3.6-2.8-.9 2.4-1Z" />
      </svg>
    );
  }

  if (normalized.includes("youtube")) {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
        <path d="M22 8.4a3 3 0 0 0-2.1-2.1C18.1 5.8 12 5.8 12 5.8s-6.1 0-7.9.5A3 3 0 0 0 2 8.4 31.3 31.3 0 0 0 1.5 12c0 1.2.2 2.4.5 3.6a3 3 0 0 0 2.1 2.1c1.8.5 7.9.5 7.9.5s6.1 0 7.9-.5a3 3 0 0 0 2.1-2.1c.3-1.2.5-2.4.5-3.6 0-1.2-.2-2.4-.5-3.6ZM10 14.9V9.1l5 2.9-5 2.9Z" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm6.9 9h-2.1a15 15 0 0 0-1-4.6 8 8 0 0 1 3.1 4.6Zm-6.9 9a13.3 13.3 0 0 1-1.7-4.1h3.4A13.3 13.3 0 0 1 12 20Zm-2-6.1a12 12 0 0 1 0-3.8h4a12 12 0 0 1 0 3.8Zm.3-5.8A13.3 13.3 0 0 1 12 4a13.3 13.3 0 0 1 1.7 4.1Zm-2.1-1.7a15 15 0 0 0-1 4.6H5.1a8 8 0 0 1 3.1-4.6Zm-3.1 6.6h2.1a15 15 0 0 0 1 4.6 8 8 0 0 1-3.1-4.6Zm10.7 4.6a15 15 0 0 0 1-4.6h2.1a8 8 0 0 1-3.1 4.6Z" />
    </svg>
  );
}
