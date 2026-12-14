interface ExternalLinkProps {
  children?: React.ReactNode;
  url: string;
}

export default function ExternalLink({ url, children }: ExternalLinkProps) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
