import clsx from 'clsx';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'danger';
    isLoading?: boolean;
    className?: string;
    textClassName?: string;
}

export function Button({
    title,
    onPress,
    variant = 'primary',
    isLoading = false,
    className,
    textClassName
}: ButtonProps) {
    const baseStyles = "h-12 rounded-xl flex-row items-center justify-center px-6 shadow-sm active:opacity-80";

    const variants = {
        primary: "bg-indigo-600",
        secondary: "bg-indigo-500",
        outline: "bg-transparent border border-slate-300 dark:border-slate-700",
        danger: "bg-red-500",
    };

    const textVariants = {
        primary: "text-white font-bold text-lg",
        secondary: "text-white font-semibold text-lg",
        outline: "text-slate-900 dark:text-white font-medium text-lg",
        danger: "text-white font-bold text-lg",
    };

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={isLoading}
            className={clsx(baseStyles, variants[variant], className)}
        >
            {isLoading ? (
                <ActivityIndicator color={variant === 'outline' ? '#000' : '#fff'} />
            ) : (
                <Text className={clsx(textVariants[variant], textClassName)}>{title}</Text>
            )}
        </TouchableOpacity>
    );
}
