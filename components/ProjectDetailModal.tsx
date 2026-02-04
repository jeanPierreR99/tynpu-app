import { IconSymbol } from '@/components/ui/icon-symbol';
import { Project, useAppStore } from '@/store/useAppStore';
import { Image } from 'expo-image';
import { FlatList, Modal, Text, TouchableOpacity, View } from 'react-native';

interface ProjectDetailModalProps {
    project: Project | null;
    onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
    const { allocations } = useAppStore();

    if (!project) return null;

    return (
        <Modal visible={!!project} animationType="slide" transparent presentationStyle="overFullScreen">
            <View className="flex-1 bg-black/60 justify-end">
                <View className="bg-white dark:bg-slate-900 rounded-t-3xl h-[85%] overflow-hidden">

                    <View className="p-6 pb-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex-row justify-between items-center">
                        <View>
                            <Text className="text-sm font-bold text-slate-500 uppercase tracking-widest">Proyecto</Text>
                            <Text className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{project.name}</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} className="bg-slate-200 dark:bg-slate-800 p-2 rounded-full">
                            <IconSymbol name="xmark" size={20} color="#64748b" />
                        </TouchableOpacity>
                    </View>

                    <View className="p-6">
                        <Text className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">{project.description}</Text>
                        <View className="mt-4 flex-row items-center">
                            <View className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: project.color }} />
                            <Text className="text-slate-500 font-medium">{allocations.filter(a => a.projectId === project.id).length} {allocations.filter(a => a.projectId === project.id).length === 1 ? 'asignado' : 'asignados'} actualmente</Text>
                        </View>
                    </View>

                    <View className="flex-1 bg-slate-50 dark:bg-black px-6 pt-6">
                        <Text className="text-lg font-bold text-slate-900 dark:text-white mb-4">Equipo Asignado</Text>

                        {allocations.filter(a => a.projectId === project.id).length === 0 ? (
                            <View className="items-center justify-center py-10 opacity-50">
                                <IconSymbol name="person.2.fill" size={48} color="#cbd5e1" />
                                <Text className="mt-4 text-slate-500">No hay consultores en este proyecto.</Text>
                            </View>
                        ) : (
                            <FlatList
                                data={allocations.filter(a => a.projectId === project.id)}
                                keyExtractor={item => item.id}
                                renderItem={({ item }) => (
                                    <View className="flex-row items-center bg-white dark:bg-slate-900 p-4 rounded-xl mb-3 border border-slate-200 dark:border-slate-800 shadow-sm">
                                        <Image
                                            source={{ uri: `https://api.dicebear.com/7.x/initials/svg?seed=${item.consultant?.name}` }}
                                            style={{ width: 40, height: 40, borderRadius: 20 }}
                                            contentFit="cover"
                                            transition={200}
                                        />
                                        <View className="ml-3 flex-1">
                                            <Text className="font-bold text-slate-900 dark:text-white">{item.consultant?.name}</Text>
                                            <Text className="text-xs text-slate-500">{item.consultant?.role}</Text>
                                        </View>
                                        <View className="items-end">
                                            <Text className="text-xs text-slate-400">Horario</Text>
                                            <Text className="font-bold text-slate-700 dark:text-slate-300">{item.startTime.substring(0, 5)} - {item.endTime.substring(0, 5)}</Text>
                                        </View>
                                    </View>
                                )}
                            />
                        )}
                    </View>

                </View>
            </View>
        </Modal>
    );
}
