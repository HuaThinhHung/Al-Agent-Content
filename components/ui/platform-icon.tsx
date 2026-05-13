import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faFacebook, faTiktok, faInstagram } from "@fortawesome/free-brands-svg-icons"

const icons = {
  facebook: faFacebook,
  tiktok: faTiktok,
  instagram: faInstagram,
}

interface PlatformIconProps {
  platform: "facebook" | "tiktok" | "instagram"
  className?: string
  size?: "xs" | "sm" | "lg" | "xl" | "2xl"
}

export function PlatformIcon({ platform, className, size = "lg" }: PlatformIconProps) {
  return <FontAwesomeIcon icon={icons[platform]} size={size} className={className} />
}
