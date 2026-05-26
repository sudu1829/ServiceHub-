
import { Wrench } from "lucide-react";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const Logo = ({ className = "", size = "md" }: LogoProps) => {
  const sizeClasses = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl",
  };

  return (
    <div className={`flex items-center gap-2 font-bold ${sizeClasses[size]} ${className}`}>
      <div className="bg-gradient-primary p-2 rounded-lg">
        <Wrench className="text-white" size={size === "sm" ? 16 : size === "md" ? 24 : 32} />
      </div>
      <span className="text-gradient">ServiceHub</span>
    </div>
  );
};

export default Logo;
