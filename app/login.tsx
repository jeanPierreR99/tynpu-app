import { Toast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, SafeAreaView, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function LoginScreen() {
    const router = useRouter();
    const login = useAppStore((state) => state.login);

    const { control, handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
            email: '',
            password: ''
        }
    });

    const [showPassword, setShowPassword] = useState(false);
    const [toast, setToast] = useState({ visible: false, message: '', type: 'error' as 'success' | 'error' | 'info' });


    const onSubmit = async (data: any) => {
        const result = await login(data.email, data.password);
        if (result.success) {
            router.replace('/(tabs)');
        } else {
            setToast({
                visible: true,
                message: result.error || 'Credenciales incorrectas',
                type: 'error'
            });
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <StatusBar style="auto" />
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <KeyboardAwareScrollView
                    contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                    className="px-8 flex-1"
                    enableOnAndroid={true}
                    // extraScrollHeight={20}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="items-center mb-10">
                        <View className="h-24 px-4 bg-indigo-600 rounded-2xl items-center justify-center mb-6 transform rotate-6 shadow-xl shadow-indigo-500/30">
                            <Text className="text-white text-4xl font-extrabold italic">TynpuAllocations</Text>
                        </View>
                        <Text className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight text-center">
                            Bienvenido
                        </Text>
                        <Text className="text-slate-500 mt-2 text-center text-lg">
                            Inicia sesión para gestionar tus recursos
                        </Text>
                    </View>

                    <View className="space-y-5">
                        <Controller
                            control={control}
                            rules={{
                                required: 'El correo es obligatorio',
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: "Correo inválido"
                                }
                            }}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input
                                    label="Correo Electrónico"
                                    placeholder="ejemplo@empresa.com"
                                    onBlur={onBlur}
                                    onChangeText={onChange}
                                    value={value}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                    error={errors.email?.message as string}
                                    className="bg-slate-50 border-slate-200"
                                />
                            )}
                            name="email"
                        />

                        <View className='mt-4'>
                            <Controller
                                control={control}
                                rules={{ required: 'La contraseña es obligatoria' }}
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <View className="relative">
                                        <Input
                                            label="Contraseña"
                                            placeholder="••••••••"
                                            secureTextEntry={!showPassword}
                                            onBlur={onBlur}
                                            onChangeText={onChange}
                                            value={value}
                                            error={errors.password?.message as string}
                                            className="bg-slate-50 border-slate-200 pr-12"
                                        />
                                        <TouchableOpacity
                                            onPress={() => setShowPassword(!showPassword)}
                                            style={{ position: 'absolute', right: 12, top: 30 }}
                                            activeOpacity={0.7}
                                        >
                                            <IconSymbol
                                                name={showPassword ? "eye.slash.fill" : "eye.fill"}
                                                size={20}
                                                color="#64748b"
                                            />
                                        </TouchableOpacity>
                                    </View>
                                )}
                                name="password"
                            />
                        </View>

                        <View className="h-4" />

                        <Button
                            title="Ingresar"
                            onPress={handleSubmit(onSubmit)}
                            className="w-full bg-indigo-600 mt-4 shadow-lg shadow-indigo-500/40 h-14 rounded-2xl"
                            textClassName="font-bold text-lg"
                        />

                        <View className="flex-row justify-center mt-8 space-x-1">
                            <Text className="text-slate-500">¿No tienes cuenta? </Text>
                            <Text className="text-indigo-600 font-bold">Regístrate</Text>
                        </View>
                    </View>
                </KeyboardAwareScrollView>
            </TouchableWithoutFeedback>
            <Toast
                visible={toast.visible}
                message={toast.message}
                type={toast.type}
                onHide={() => setToast({ ...toast, visible: false })}
            />
        </SafeAreaView>
    );
}
