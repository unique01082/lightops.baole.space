interface ApertureLogoProps {
  size?: number;
  className?: string;
}

export function ApertureLogo({ size = 24, className = '' }: ApertureLogoProps) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}brand/logo.svg`}
      width={size}
      height={size}
      alt="LightOps"
      className={className}
    />
  );
}
