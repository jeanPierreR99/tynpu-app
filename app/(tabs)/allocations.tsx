
import { Toast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Consultant, Project, useAppStore } from '@/store/useAppStore';
import DateTimePicker from '@react-native-community/datetimepicker';
import clsx from 'clsx';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { FlatList, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AllocationsScreen() {
    const insets = useSafeAreaInsets();
    const {
        consultants,
        projects,
        addAllocation,
        fetchConsultants,
        fetchProjects,
        consultantsPage,
        hasMoreConsultants,
        projectsPage,
        hasMoreProjects
    } = useAppStore();
    const { control, handleSubmit, setValue, reset, watch, formState: { errors } } = useForm({
        defaultValues: {
            consultantId: '',
            consultantName: '',
            projectId: '',
            projectName: '',
            startTime: new Date(new Date().setHours(9, 0, 0, 0)),
            endTime: new Date(new Date().setHours(17, 0, 0, 0)),
        }
    });

    const [loadingMore, setLoadingMore] = useState(false);

    const handleLoadMore = async () => {
        if (modalType === 'consultant' && hasMoreConsultants && !loadingMore) {
            setLoadingMore(true);
            await fetchConsultants(consultantsPage + 1);
            setLoadingMore(false);
        } else if (modalType === 'project' && hasMoreProjects && !loadingMore) {
            setLoadingMore(true);
            await fetchProjects(projectsPage + 1);
            setLoadingMore(false);
        }
    };

    const [modalType, setModalType] = useState<'consultant' | 'project' | null>(null);
    const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'error' | 'info' });

    const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
        setToast({ visible: true, message, type });
    };

    const [showStartTimePicker, setShowStartTimePicker] = useState(false);
    const [showEndTimePicker, setShowEndTimePicker] = useState(false);

    const onSubmit = async (data: any) => {
        const formatHHmm = (date: Date) => {
            const h = date.getHours().toString().padStart(2, '0');
            const m = date.getMinutes().toString().padStart(2, '0');
            return `${h}:${m}`;
        };

        const startTimeStr = formatHHmm(data.startTime);
        const endTimeStr = formatHHmm(data.endTime);

        if (data.startTime >= data.endTime) {
            showToast('La hora de fin debe ser posterior a la de inicio.', 'error');
            return;
        }

        const result = await addAllocation({
            consultantId: data.consultantId,
            projectId: data.projectId,
            startTime: startTimeStr,
            endTime: endTimeStr
        });

        if (result.success) {
            showToast('¡Consultor asignado correctamente!');
            reset({
                consultantId: '',
                consultantName: '',
                projectId: '',
                projectName: '',
                startTime: new Date(new Date().setHours(9, 0, 0, 0)),
                endTime: new Date(new Date().setHours(17, 0, 0, 0)),
            });
        } else {
            showToast(result.error || 'No se pudo asignar.', 'error');
        }
    };

    const formatTime = (date: Date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const renderModalContent = () => {
        const isConsultant = modalType === 'consultant';
        const data: (Consultant | Project)[] = isConsultant ? consultants : projects;

        return (
            <View className="flex-1 bg-black/50 justify-end">
                <View className="bg-white dark:bg-slate-900 rounded-t-3xl h-[80%] overflow-hidden shadow-2xl">
                    <View className="p-5 border-b border-slate-100 dark:border-slate-800 flex-row justify-between items-center bg-slate-50 dark:bg-slate-900">
                        <Text className="text-xl font-bold text-slate-800 dark:text-white">
                            Seleccionar {isConsultant ? 'Consultor' : 'Proyecto'}
                        </Text>
                        <TouchableOpacity onPress={() => setModalType(null)} className="bg-slate-200 dark:bg-slate-800 p-2 rounded-full">
                            <IconSymbol name="xmark" size={20} color="#64748b" />
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={data}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
                        onEndReached={handleLoadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={() => loadingMore ? (
                            <View className="py-4 items-center">
                                <Text className="text-slate-400 italic">Cargando...</Text>
                            </View>
                        ) : null}
                        renderItem={({ item }) => {
                            if (isConsultant) {
                                const c = item as Consultant;
                                return (
                                    <TouchableOpacity
                                        className="flex-row items-center p-4 mb-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 active:bg-slate-50"
                                        onPress={() => {
                                            setValue('consultantId', c.id);
                                            setValue('consultantName', c.name);
                                            setModalType(null);
                                        }}
                                    >
                                        <Image source={{ uri: `https://api.dicebear.com/7.x/initials/svg?seed=${c.name}` }}
                                            style={{ width: 48, height: 48, borderRadius: 24, marginRight: 16 }} />
                                        <View>
                                            <Text className="text-lg font-bold text-slate-900 dark:text-white">{c.name}</Text>
                                            <Text className="text-slate-500 text-sm font-medium">{c.role}</Text>
                                        </View>
                                    </TouchableOpacity>
                                );
                            } else {
                                const p = item as Project;
                                return (
                                    <TouchableOpacity
                                        className="flex-row mb-4 items-center p-4 bg-gray-50 dark:bg-slate-800 rounded-2xl border-l-4 border-slate-100 dark:border-slate-700 shadow-sm"
                                        style={{ borderLeftColor: p.color }}
                                        onPress={() => {
                                            setValue('projectId', p.id);
                                            setValue('projectName', p.name);
                                            setModalType(null);
                                        }}
                                    >
                                        <View className="flex-1">
                                            <Text className="text-lg font-bold text-slate-900 dark:text-white">{p.name}</Text>
                                            <Text className="text-slate-500 text-sm" numberOfLines={1}>{p.description}</Text>
                                        </View>
                                        <IconSymbol name="chevron.right" size={20} color="#cbd5e1" />
                                    </TouchableOpacity>
                                );
                            }
                        }}
                    />
                </View>
            </View>
        );
    };

    const router = useRouter();

    return (
        <View style={{ paddingTop: insets.top }} className="flex-1 bg-slate-50 dark:bg-black">
            {/* <View style={{ paddingTop: insets.top }} className="bg-white dark:bg-slate-900 pb-4 px-6 border-b border-slate-100 dark:border-slate-800 flex-row justify-between items-center shadow-sm z-10"> */}

            <View className="px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 mb-2">
                <Text className="text-2xl font-bold text-slate-900 dark:text-white">Nueva Asignación</Text>
                <Text className="text-slate-500">Programa actividades para tu equipo</Text>
            </View>

            <ScrollView className="p-6 space-y-6">
                <View className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm space-y-6 mb-20">

                    {/* Consultant Select */}
                    <View className='mb-4'>
                        <Text className="text-slate-600 dark:text-slate-300 font-bold text-sm ml-1 mb-2 uppercase tracking-wide">Consultor</Text>
                        <TouchableOpacity
                            onPress={() => setModalType('consultant')}
                            className="w-full h-16 px-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex-row items-center justify-between"
                        >
                            <View className="flex-row items-center">
                                <IconSymbol name="person.2.fill" size={20} color="#64748b" />
                                <Text className={clsx("text-base font-medium ml-3", watch('consultantName') ? "text-slate-900 dark:text-white" : "text-slate-400")}>
                                    {watch('consultantName') || "Seleccionar..."}
                                </Text>
                            </View>
                            <IconSymbol name="chevron.right" size={20} color="#9ca3af" />
                        </TouchableOpacity>
                        <Controller control={control} name="consultantId" rules={{ required: true }} render={() => <View />} />
                        {errors.consultantId && <Text className="text-red-500 text-xs ml-1 mt-1 font-medium">Debes seleccionar un consultor</Text>}
                    </View>

                    {/* Project Select */}
                    <View className='mb-4'>
                        <Text className="text-slate-600 dark:text-slate-300 font-bold text-sm ml-1 mb-2 uppercase tracking-wide">Proyecto</Text>
                        <TouchableOpacity
                            onPress={() => setModalType('project')}
                            className="w-full h-16 px-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex-row items-center justify-between"
                        >
                            <View className="flex-row items-center">
                                <IconSymbol name="briefcase" size={20} color="#64748b" />
                                <Text className={clsx("text-base font-medium ml-3", watch('projectName') ? "text-slate-900 dark:text-white" : "text-slate-400")}>
                                    {watch('projectName') || "Seleccionar..."}
                                </Text>
                            </View>
                            <IconSymbol name="chevron.right" size={20} color="#9ca3af" />
                        </TouchableOpacity>
                        <Controller control={control} name="projectId" rules={{ required: true }} render={() => <View />} />
                        {errors.projectId && <Text className="text-red-500 text-xs ml-1 mt-1 font-medium">Debes seleccionar un proyecto</Text>}
                    </View>

                    {/* Time Pickers */}
                    <View className="flex-row space-x-4 gap-4">
                        <View className="flex-1">
                            <Text className="text-slate-600 dark:text-slate-300 font-bold text-sm ml-1 mb-2 uppercase tracking-wide">Inicio</Text>
                            <Controller
                                control={control}
                                name="startTime"
                                render={({ field: { value, onChange } }) => (
                                    <View>
                                        <TouchableOpacity onPress={() => setShowStartTimePicker(true)} className="w-full h-14 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 justify-center">
                                            <Text className="text-slate-900 dark:text-white font-medium text-base">{formatTime(value)}</Text>
                                        </TouchableOpacity>
                                        {showStartTimePicker && (
                                            <DateTimePicker
                                                value={value}
                                                mode="time"
                                                display="default"
                                                onChange={(event, selectedDate) => {
                                                    setShowStartTimePicker(false);
                                                    if (selectedDate) onChange(selectedDate);
                                                }}
                                            />
                                        )}
                                    </View>
                                )}
                            />
                        </View>

                        <View className="flex-1">
                            <Text className="text-slate-600 dark:text-slate-300 font-bold text-sm ml-1 mb-2 uppercase tracking-wide">Fin</Text>
                            <Controller
                                control={control}
                                name="endTime"
                                render={({ field: { value, onChange } }) => (
                                    <View>
                                        <TouchableOpacity onPress={() => setShowEndTimePicker(true)} className="w-full h-14 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 justify-center">
                                            <Text className="text-slate-900 dark:text-white font-medium text-base">{formatTime(value)}</Text>
                                        </TouchableOpacity>
                                        {showEndTimePicker && (
                                            <DateTimePicker
                                                value={value}
                                                mode="time"
                                                display="default"
                                                onChange={(event, selectedDate) => {
                                                    setShowEndTimePicker(false);
                                                    if (selectedDate) onChange(selectedDate);
                                                }}
                                            />
                                        )}
                                    </View>
                                )}
                            />
                        </View>
                    </View>

                    <View className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <Button
                            title="Confirmar Asignación"
                            onPress={handleSubmit(onSubmit)}
                            className="bg-indigo-600 rounded-2xl h-14 shadow-lg shadow-indigo-500/30"
                            textClassName="font-bold text-lg"
                        />
                    </View>
                </View>
            </ScrollView>

            <Modal visible={modalType !== null} animationType="fade" transparent>
                {modalType && renderModalContent()}
            </Modal>

            <Toast
                visible={toast.visible}
                message={toast.message}
                type={toast.type}
                onHide={() => setToast({ ...toast, visible: false })}
            />
        </View>
    );
}
