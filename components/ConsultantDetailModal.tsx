import { IconSymbol } from '@/components/ui/icon-symbol';
import { Allocation, Consultant, Project } from '@/store/useAppStore';
import { Image } from 'expo-image';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';

interface ConsultantDetailModalProps {
    consultant: Consultant | null;
    onClose: () => void;
    activeAllocation?: Allocation;
    project?: Project;
}

export function ConsultantDetailModal({ consultant, onClose, activeAllocation, project }: ConsultantDetailModalProps) {
    if (!consultant) return null;

    return (
        <Modal visible={!!consultant} animationType="slide" transparent presentationStyle="overFullScreen">
            <View className="flex-1 bg-black/60 justify-end">
                <View className="bg-white dark:bg-slate-900 rounded-t-3xl h-[85%] overflow-hidden">

                    <View className="h-32 bg-indigo-600 w-full absolute top-0" />

                    <View className="p-6 pt-2 items-end">
                        <TouchableOpacity onPress={onClose} className="bg-black/20 p-2 rounded-full mt-4">
                            <IconSymbol name="xmark" size={24} color="white" />
                        </TouchableOpacity>
                    </View>

                    <View className="px-6 -mt-10 items-center">
                        <Image
                            source={{ uri: `https://api.dicebear.com/7.x/initials/svg?seed=${consultant.name}` }}
                            style={{ width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: 'white' }}
                        />
                        <Text className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{consultant.name}</Text>
                        <Text className="text-indigo-600 font-medium text-lg">{consultant.role}</Text>
                    </View>

                    <ScrollView className="mt-6 px-6 pb-10">
                        <View className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl mb-6 flex-row items-center border border-slate-100 dark:border-slate-700">
                            <View className={`w-3 h-3 rounded-full mr-3 ${activeAllocation ? 'bg-amber-500' : 'bg-green-500'}`} />
                            <View className="flex-1">
                                <Text className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Estado Actual</Text>
                                <Text className="text-slate-900 dark:text-white font-semibold text-lg">
                                    {activeAllocation ? `Ocupado en ${project?.name}` : 'Disponible para asignar'}
                                </Text>
                                {activeAllocation && (
                                    <Text className="text-slate-500">Hasta las {activeAllocation.endTime.substring(0, 5)}</Text>
                                )}
                            </View>
                        </View>

                        <View className="mb-6 space-y-3">
                            <Text className="text-slate-900 dark:text-white font-bold text-lg mb-1">Contacto</Text>

                            <View className="flex-row items-center mb-2">
                                <View className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center mr-3">
                                    <IconSymbol name="envelope.fill" size={16} color="#64748b" />
                                </View>
                                <Text className="text-slate-700 dark:text-slate-300 text-base">{consultant.email || 'No email'}</Text>
                            </View>
                            <View className="flex-row items-center">
                                <View className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center mr-3">
                                    <IconSymbol name="phone.fill" size={16} color="#64748b" />
                                </View>
                                <Text className="text-slate-700 dark:text-slate-300 text-base">{consultant.phone || 'No phone'}</Text>
                            </View>
                        </View>

                        <View className="mb-8">
                            <Text className="text-slate-900 dark:text-white font-bold text-lg mb-1">Habilidades</Text>
                            <View className="flex-row flex-wrap gap-2">
                                {consultant.skills.map((skill, index) => (
                                    <View key={index} className="bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-lg border border-indigo-100 dark:border-indigo-800">
                                        <Text className="text-indigo-700 dark:text-indigo-300 font-medium">{skill}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>

                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
