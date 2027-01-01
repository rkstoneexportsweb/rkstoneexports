import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export function MediaImage(props: ImageProps) {
  return <Image {...props} key={String(props.src)} data-media=""
    onLoad={event => event.currentTarget.classList.add("ready")}
    onError={props.onError ?? (event => event.currentTarget.classList.add("failed"))} />;
}

export function Thumbnail({ src, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  const [failed, setFailed] = useState<string>();
  if (process.env.NODE_ENV !== "production" || src === failed || !src.startsWith("/stone/")) {
    return <MediaImage {...props} src={src} />;
  }
  return <MediaImage {...props} src={src.replace("/stone/", "/thumbs/")} onError={() => setFailed(src)} />;
}

export function QuoteSkeleton() {
  return (
    <div className="quote-skeleton" role="status" aria-label="Loading quote form">
      <i /><i /><i /><i /><i /><i />
    </div>
  );
}
