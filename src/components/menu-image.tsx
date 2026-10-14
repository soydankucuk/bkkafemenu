type MenuImageProps = {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
};

export function MenuImage({ src, alt, priority = false, className }: MenuImageProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className={className}
    />
  );
}
