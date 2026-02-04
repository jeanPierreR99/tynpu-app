import { IconSymbol } from '@/components/ui/icon-symbol';
import { useEffect, useRef } from 'react';
import { Animated, Modal, Text, TouchableOpacity, View } from 'react-native';

interface ActionSheetOption {
    label: string;
    icon?: string;
    onPress: () => void;
    destructive?: boolean;
}

interface ActionSheetProps {
    visible: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    options: ActionSheetOption[];
}

export function ActionSheet({ visible, onClose, title, subtitle, options }: ActionSheetProps) {
    const slideAnim = useRef(new Animated.Value(300)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 65,
                    friction: 11,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 300,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
            <TouchableOpacity
                activeOpacity={1}
                onPress={onClose}
                className="flex-1 bg-black/50 justify-end"
            >
                <Animated.View
                    style={{
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }]
                    }}
                >
                    <TouchableOpacity activeOpacity={1}>
                        <View className="bg-white dark:bg-slate-900 rounded-t-3xl overflow-hidden">
                            <View className="px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-800">
                                <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                                    {title}
                                </Text>
                                {subtitle && (
                                    <Text className="text-slate-500 dark:text-slate-400 text-sm">
                                        {subtitle}
                                    </Text>
                                )}
                            </View>

                            <View className="py-2">
                                {options.map((option, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => {
                                            option.onPress();
                                            onClose();
                                        }}
                                        className="flex-row items-center px-6 py-4 active:bg-slate-50 dark:active:bg-slate-800"
                                    >
                                        {option.icon && (
                                            <View className={`w-10 h-10 rounded-full items-center justify-center mr-4 ${option.destructive
                                                ? 'bg-red-50 dark:bg-red-900/20'
                                                : 'bg-indigo-50 dark:bg-indigo-900/20'
                                                }`}>
                                                <IconSymbol
                                                    name={option.icon as any}
                                                    size={20}
                                                    color={option.destructive ? '#ef4444' : '#6366f1'}
                                                />
                                            </View>
                                        )}
                                        <Text className={`text-lg font-semibold flex-1 ${option.destructive
                                            ? 'text-red-500'
                                            : 'text-slate-900 dark:text-white'
                                            }`}>
                                            {option.label}
                                        </Text>
                                        <IconSymbol name={"chevron.right" as any} size={18} color="#9ca3af" />
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <View className="px-6 pb-8 pt-2">
                                <TouchableOpacity
                                    onPress={onClose}
                                    className="w-full h-14 bg-slate-100 dark:bg-slate-800 rounded-2xl items-center justify-center"
                                >
                                    <Text className="text-slate-700 dark:text-slate-300 font-bold text-base">
                                        Cancelar
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableOpacity>
                </Animated.View>
            </TouchableOpacity>
        </Modal>
    );
}
