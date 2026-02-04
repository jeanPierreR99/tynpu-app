import clsx from 'clsx';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConsultantForm, ProjectForm } from '@/components/Forms';
import { Toast } from '@/components/Toast';

function AddConsultantForm({ onSuccess }: { onSuccess: (message: string) => void }) {
    return (
        <View className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm space-y-4 mb-6">
            <Text className="text-xl font-bold text-slate-800 dark:text-white mb-2">Nuevo Consultor</Text>
            <ConsultantForm onSubmitSuccess={() => onSuccess('¡Consultor agregado correctamente!')} />
        </View>
    );
}

function AddProjectForm({ onSuccess }: { onSuccess: (message: string) => void }) {
    return (
        <View className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm space-y-4 mb-20">
            <Text className="text-xl font-bold text-slate-800 dark:text-white mb-2">Nuevo Proyecto</Text>
            <ProjectForm onSubmitSuccess={() => onSuccess('¡Proyecto creado correctamente!')} />
        </View>
    );
}


import { useRouter } from 'expo-router';

export default function ManageScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const [tab, setTab] = useState<'consultants' | 'projects'>('consultants');
    const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'error' | 'info' });

    const handleTabChange = (newTab: 'consultants' | 'projects') => {
        setTab(newTab);
    };

    const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
        setToast({ visible: true, message, type });
    };

    return (
        <View style={{ paddingTop: insets.top }} className="flex-1 bg-slate-50 dark:bg-black">
            <StatusBar style="auto" />
            <View className="px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 mb-2">
                <Text className="text-2xl font-bold text-slate-900 dark:text-white">Gestión</Text>
                <Text className="text-slate-500">Administra tus recursos y cartera</Text>
            </View>

            <View className="flex-row px-6 my-4 space-x-4">
                <TouchableOpacity
                    onPress={() => handleTabChange('consultants')}
                    className={clsx("flex-1 py-3 rounded-xl items-center", tab === 'consultants' ? "bg-indigo-600" : "bg-white dark:bg-slate-800")}
                >
                    <Text className={clsx("font-bold", tab === 'consultants' ? "text-white" : "text-slate-600 dark:text-slate-300")}>Consultores</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => handleTabChange('projects')}
                    className={clsx("flex-1 py-3 rounded-xl items-center", tab === 'projects' ? "bg-indigo-600" : "bg-white dark:bg-slate-800")}
                >
                    <Text className={clsx("font-bold", tab === 'projects' ? "text-white" : "text-slate-600 dark:text-slate-300")}>Proyectos</Text>
                </TouchableOpacity>
            </View>

            <ScrollView className="px-6 flex-1">
                {tab === 'consultants' ? <AddConsultantForm onSuccess={showToast} /> : <AddProjectForm onSuccess={showToast} />}
            </ScrollView>

            <Toast
                visible={toast.visible}
                message={toast.message}
                type={toast.type}
                onHide={() => setToast({ ...toast, visible: false })}
            />
        </View>
    );
}
