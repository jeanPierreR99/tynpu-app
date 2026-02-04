import { IconSymbol } from '@/components/ui/icon-symbol';
import { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';

interface ToastProps {
    visible: boolean;
    message: string;
    type?: 'success' | 'error' | 'info';
    onHide: () => void;
}

export function Toast({ visible, message, type = 'success', onHide }: ToastProps) {
    const slideAnim = useRef(new Animated.Value(-100)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 80,
                    friction: 10,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();

            const timer = setTimeout(() => {
                Animated.parallel([
                    Animated.timing(slideAnim, {
                        toValue: -100,
                        duration: 200,
                        useNativeDriver: true,
                    }),
                    Animated.timing(opacityAnim, {
                        toValue: 0,
                        duration: 200,
                        useNativeDriver: true,
                    }),
                ]).start(() => onHide());
            }, 3000);

            return () => clearTimeout(timer);
        }
    }, [visible, message]);

    if (!visible) return null;

    const colors = {
        success: {
            bg: 'bg-green-500',
            icon: 'checkmark.circle.fill',
        },
        error: {
            bg: 'bg-red-500',
            icon: 'xmark.circle.fill',
        },
        info: {
            bg: 'bg-indigo-500',
            icon: 'info.circle.fill',
        },
    };

    const config = colors[type];

    return (
        <Animated.View
            style={{
                transform: [{ translateY: slideAnim }],
                opacity: opacityAnim,
                position: 'absolute',
                top: 50,
                left: 20,
                right: 20,
                zIndex: 9999,
            }}
        >
            <View className={`${config.bg} rounded-2xl p-4 shadow-2xl flex-row items-center`}>
                <View className="bg-white/20 w-10 h-10 rounded-full items-center justify-center mr-3">
                    <IconSymbol name={config.icon as any} size={24} color="white" />
                </View>
                <Text className="text-white font-bold text-base flex-1">{message}</Text>
            </View>
        </Animated.View>
    );
}
