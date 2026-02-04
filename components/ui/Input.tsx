import clsx from 'clsx';
import { Text, TextInput, TextInputProps, View } from 'react-native';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    containerClassName?: string;
}

export function Input({
    label,
    error,
    containerClassName,
    className,
    ...props
}: InputProps) {
    return (
        <View className={clsx("w-full space-y-2", containerClassName)}>
            {label && (
                <Text className="text-slate-600 dark:text-slate-300 font-medium text-sm ml-1">
                    {label}
                </Text>
            )}
            <TextInput
                placeholderTextColor="#9ca3af"
                className={clsx(
                    "w-full h-12 px-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white",
                    error && "border-red-500",
                    className
                )}
                {...props}
            />
            {error && (
                <Text className="text-red-500 text-xs ml-1">{error}</Text>
            )}
        </View>
    );
}
