import Image, { type ImageProps } from "next/image";

export function MediaImage(props: ImageProps) {
  return <Image {...props} key={String(props.src)} data-media=""
    onLoad={event => event.currentTarget.classList.add("ready")}
    onError={event => event.currentTarget.classList.add("failed")} />;
}

export function Thumbnail({ src, ...props }: ImageProps & { src: string }) {
  const url = process.env.NODE_ENV === "production" && src.startsWith("/stone/")
    ? "/thumbs/" + src.slice(7) : src;
  return <MediaImage {...props} src={url} />;
}

export function QuoteSkeleton() {
  return (
    <div className="quote-skeleton" role="status" aria-label="Loading quote form">
      <i /><i /><i /><i /><i /><i />
    </div>
  );
}
