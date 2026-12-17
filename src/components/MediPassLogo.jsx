import Image from "next/image";
import mediPassLogoImage from "../../public/images/medipass-logo.png";

export default function MediPassLogo({
  onDark = false,
  className = "h-7 w-auto",
}) {
  const image = (
    <Image
      src={mediPassLogoImage}
      alt=""
      aria-hidden="true"
      className={`${className} shrink-0 object-contain select-none`}
    />
  );

  if (onDark) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-white px-2 py-1"
      >
        {image}
      </span>
    );
  }

  return image;
}
