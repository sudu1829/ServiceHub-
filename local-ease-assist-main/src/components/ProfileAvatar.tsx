import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ProfileAvatarProps {
  imageUrl?: string | null;
  firstName?: string;
  lastName?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  imageUrl,
  firstName,
  lastName,
  name,
  size = 'md',
  className = ''
}) => {
  const getInitials = () => {
    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    }
    if (name) {
      const nameParts = name.split(' ');
      if (nameParts.length >= 2) {
        return `${nameParts[0].charAt(0)}${nameParts[1].charAt(0)}`.toUpperCase();
      }
      return name.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'h-8 w-8 text-xs';
      case 'md':
        return 'h-10 w-10 text-sm';
      case 'lg':
        return 'h-16 w-16 text-lg';
      case 'xl':
        return 'h-20 w-20 text-xl';
      default:
        return 'h-10 w-10 text-sm';
    }
  };

  const getImageUrl = () => {
    if (!imageUrl) return "";
    // If the URL already starts with http, return as is
    if (imageUrl.startsWith('http')) return imageUrl;
    // Otherwise, prepend the backend URL
    return `http://localhost:5000${imageUrl}`;
  };

  return (
    <Avatar className={`${getSizeClasses()} ${className}`}>
      <AvatarImage 
        src={getImageUrl()} 
        alt={name || `${firstName} ${lastName}` || 'Profile'} 
      />
      <AvatarFallback className="bg-blue-100 text-blue-600 font-medium">
        {getInitials()}
      </AvatarFallback>
    </Avatar>
  );
};

export default ProfileAvatar; 