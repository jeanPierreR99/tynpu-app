import { ConsultantDetailModal } from '@/components/ConsultantDetailModal';
import { ConsultantForm, ProjectForm } from '@/components/Forms';
import { ProjectDetailModal } from '@/components/ProjectDetailModal';

import { ActionSheet } from '@/components/ActionSheet';
import { Toast } from '@/components/Toast';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Allocation, Consultant, Project, useAppStore } from '@/store/useAppStore';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { FlatList, Modal, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function DashboardHeader() {
  const { user, logout } = useAppStore();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ paddingTop: insets.top }} className="bg-white dark:bg-slate-900 pb-4 px-6 border-b border-slate-100 dark:border-slate-800 flex-row justify-between items-center shadow-sm z-10">
      <View>
        <Text className="text-slate-500 dark:text-slate-400 text-sm font-medium">Bienvenido de nuevo,</Text>
        <Text className="text-2xl font-bold text-slate-900 dark:text-white">{user?.name || 'Gerente'}</Text>
      </View>
      <TouchableOpacity
        onPress={logout}
        className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full items-center justify-center border border-slate-200 dark:border-slate-700"
      >
        <IconSymbol name="rectangle.portrait.and.arrow.right" size={20} color="#64748b" />
      </TouchableOpacity>
    </View>
  );
}

function ProjectCard({ project, onPress, onLongPress }: { project: Project, onPress: () => void, onLongPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={500}
      className="mr-4 w-72 h-40 p-5 rounded-3xl justify-between shadow-lg shadow-blue-900/10"
      style={{ backgroundColor: project.color }}
    >
      <View>
        <View className="flex-row justify-between items-start">
          <Text className="text-white font-bold text-xl flex-1 mr-2">{project.name}</Text>
          <View className="bg-white/20 px-2 py-1 rounded-lg backdrop-blur-md">
            <Text className="text-white text-xs font-bold">{project.count} Activos</Text>
          </View>
        </View>
        <Text className="text-white/80 text-sm mt-2 leading-5" numberOfLines={2}>{project.description}</Text>
      </View>
      <View className="flex-row items-center justify-end">
        <View className="bg-white/20 p-2 rounded-full">
          <IconSymbol name="chevron.right" size={20} color="white" />
        </View>
      </View>
    </TouchableOpacity>
  );
}

function ConsultantCard({ consultant, activeAllocation, project, onPress, onLongPress }: { consultant: Consultant, activeAllocation?: Allocation, project?: Project, onPress: () => void, onLongPress: () => void }) {
  const isBusy = !!activeAllocation;

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={500}
      className="flex-row items-center p-4 mx-6 mb-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm active:opacity-70"
    >
      <View className="relative">
        <Image
          source={{ uri: `https://api.dicebear.com/7.x/initials/svg?seed=${consultant.name}` }}
          style={{ width: 56, height: 56, borderRadius: 28 }}
          contentFit="cover"
          transition={200}
        />
        <View className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 ${isBusy ? 'bg-amber-500' : 'bg-green-500'}`} />
      </View>

      <View className="ml-4 flex-1">
        <Text className="text-lg font-bold text-slate-900 dark:text-white">{consultant.name}</Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400 font-medium">{consultant.role}</Text>

        {isBusy && project ? (
          <View className="mt-2 flex-row items-center bg-slate-50 dark:bg-slate-800 self-start px-2 py-1 rounded-md">
            <View className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: project.color }} />
            <Text className="text-xs text-slate-700 dark:text-slate-300 font-medium">
              En {project.name} • <Text className="text-slate-400">Hasta {activeAllocation.endTime.substring(0, 5)}</Text>
            </Text>
          </View>
        ) : (
          <View className="mt-2 flex-row items-center self-start">
            <Text className="text-xs text-green-600 dark:text-green-400 font-medium bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-md">
              Disponible para asignar
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const {
    consultants,
    projects,
    totalConsultants,
    totalProjects,
    allocations,
    fetchConsultants,
    fetchProjects,
    deleteConsultant,
    deleteProject,
    consultantsPage,
    hasMoreConsultants,
    projectsPage,
    hasMoreProjects,
    fetchAllAllocations
  } = useAppStore();
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingMoreProjects, setLoadingMoreProjects] = useState(false);
  const { fetchAllocations } = useAppStore();

  const onRefresh = async () => {
    setRefreshing(true);
    const results = await Promise.all([
      fetchConsultants(1),
      fetchProjects(1),
      // fetchAllAllocations()
    ]);
    setRefreshing(false);

    results.forEach(res => {
      if (!res.success) showToast(res.error || 'Error al sincronizar', 'error');
    });
  };

  const handleLoadMore = async () => {
    if (hasMoreConsultants && !loadingMore && !refreshing) {
      setLoadingMore(true);
      await fetchConsultants(consultantsPage + 1);
      setLoadingMore(false);
    }
  };

  const handleLoadMoreProjects = async () => {
    if (hasMoreProjects && !loadingMoreProjects && !refreshing) {
      setLoadingMoreProjects(true);
      await fetchProjects(projectsPage + 1);
      setLoadingMoreProjects(false);
    }
  };

  const [selectedConsultant, setSelectedConsultant] = useState<Consultant | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editConsultant, setEditConsultant] = useState<Consultant | null>(null);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [actionSheetConsultant, setActionSheetConsultant] = useState<Consultant | null>(null);
  const [actionSheetProject, setActionSheetProject] = useState<Project | null>(null);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'error' | 'info' });

  useEffect(() => {
    if (consultants.length === 0) {
      fetchConsultants();
      fetchProjects();
      fetchAllAllocations();
    }
  }, []);


  const getActiveAllocation = (cid: string) => allocations.find(a => a.consultantId === cid);
  const getProject = (pid?: string) => pid ? projects.find(p => p.id === pid) : undefined;

  const getProjectTeam = async (pid: string) => {
    const response = await fetchAllocations(pid);
    return response;
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ visible: true, message, type });
  };

  const handleConsultantLongPress = (consultant: Consultant) => {
    setActionSheetConsultant(consultant);
  };

  const handleProjectLongPress = (project: Project) => {
    setActionSheetProject(project);
  };

  const ListHeader = () => (
    <View className="mb-6 pt-4 px-6">
      <View className="flex-row justify-between items-end mb-6">
        <Text className="text-xl font-bold text-slate-900 dark:text-white">Proyectos Activos</Text>
        <Text className="text-slate-500 text-sm font-medium">{totalProjects} activos</Text>
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={projects}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            onPress={() => {
              setSelectedProject(item)
              getProjectTeam(item.id)
            }}
            onLongPress={() => handleProjectLongPress(item)}
          />
        )}
        contentContainerStyle={{ paddingRight: 24 }}
        onEndReached={handleLoadMoreProjects}
        onEndReachedThreshold={0.5}
        className="mb-8"
      />

      <View className="flex-row justify-between items-end mb-4">
        <Text className="text-xl font-bold text-slate-900 dark:text-white">Equipo de Consultoría</Text>
        <Text className="text-slate-500 text-sm font-medium">{totalConsultants} miembros</Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-slate-50 dark:bg-black">
      <StatusBar style="auto" />
      <DashboardHeader />
      <FlatList
        data={consultants}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const alloc = getActiveAllocation(item.id);
          return (
            <ConsultantCard
              consultant={item}
              activeAllocation={alloc}
              project={getProject(alloc?.projectId)}
              onPress={() => setSelectedConsultant(item)}
              onLongPress={() => handleConsultantLongPress(item)}
            />
          );
        }}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={() => loadingMore ? (
          <View className="py-6 items-center">
            <Text className="text-slate-500 font-medium italic">Cargando más...</Text>
          </View>
        ) : null}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        className="px-0"
      />

      <ConsultantDetailModal
        consultant={selectedConsultant}
        onClose={() => setSelectedConsultant(null)}
        activeAllocation={selectedConsultant ? getActiveAllocation(selectedConsultant.id) : undefined}
        project={selectedConsultant ? getProject(getActiveAllocation(selectedConsultant.id)?.projectId) : undefined}
      />

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <Modal
        visible={!!editConsultant}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setEditConsultant(null)}
      >
        <View className="flex-1 bg-white dark:bg-slate-900 p-6">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-xl font-bold dark:text-white">Editar Consultor</Text>
            <TouchableOpacity onPress={() => setEditConsultant(null)}>
              <Text className="text-blue-500 font-bold">Cerrar</Text>
            </TouchableOpacity>
          </View>
          {editConsultant && (
            <ConsultantForm
              initialValues={editConsultant}
              submitLabel="Actualizar"
              onSubmitSuccess={() => {
                setEditConsultant(null);
                showToast('¡Consultor actualizado correctamente!');
              }}
            />
          )}
        </View>
      </Modal>

      <Modal
        visible={!!editProject}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setEditProject(null)}
      >
        <View className="flex-1 bg-white dark:bg-slate-900 p-6">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-xl font-bold dark:text-white">Editar Proyecto</Text>
            <TouchableOpacity onPress={() => setEditProject(null)}>
              <Text className="text-blue-500 font-bold">Cerrar</Text>
            </TouchableOpacity>
          </View>
          {editProject && (
            <ProjectForm
              initialValues={editProject}
              submitLabel="Actualizar"
              onSubmitSuccess={() => {
                setEditProject(null);
                showToast('¡Proyecto actualizado correctamente!');
              }}
            />
          )}
        </View>
      </Modal>

      <ActionSheet
        visible={!!actionSheetConsultant}
        onClose={() => setActionSheetConsultant(null)}
        title="Opciones de Consultor"
        subtitle={actionSheetConsultant?.name}
        options={[
          {
            label: 'Editar',
            icon: 'pencil',
            onPress: () => {
              if (actionSheetConsultant) {
                setEditConsultant(actionSheetConsultant);
                setActionSheetConsultant(null);
              }
            }
          },
          {
            label: 'Eliminar',
            icon: 'trash',
            destructive: true,
            onPress: () => {
              if (actionSheetConsultant) {
                const isBusy = !!allocations.find(a => a.consultantId === actionSheetConsultant.id);
                if (isBusy) {
                  showToast('No se puede eliminar un consultor con asignación activa', 'error');
                  setActionSheetConsultant(null);
                } else {
                  deleteConsultant(actionSheetConsultant.id).then(res => {
                    if (res.success) {
                      showToast('Consultor eliminado correctamente');
                    } else {
                      showToast(res.error || 'Error al eliminar', 'error');
                    }
                  });
                  setActionSheetConsultant(null);
                }
              }
            }
          }
        ]}
      />

      <ActionSheet
        visible={!!actionSheetProject}
        onClose={() => setActionSheetProject(null)}
        title="Opciones de Proyecto"
        subtitle={actionSheetProject?.name}
        options={[
          {
            label: 'Editar',
            icon: 'pencil',
            onPress: () => {
              if (actionSheetProject) {
                setEditProject(actionSheetProject);
                setActionSheetProject(null);
              }
            }
          },
          {
            label: 'Eliminar',
            icon: 'trash',
            destructive: true,
            onPress: () => {
              if (actionSheetProject) {
                const hasAllocations = allocations.some(a => a.projectId === actionSheetProject.id);
                if (hasAllocations) {
                  showToast('No se puede eliminar un proyecto con asignaciones activas', 'error');
                  setActionSheetProject(null);
                } else {
                  deleteProject(actionSheetProject.id).then(res => {
                    if (res.success) {
                      showToast('Proyecto eliminado correctamente');
                    } else {
                      showToast(res.error || 'Error al eliminar', 'error');
                    }
                  });
                  setActionSheetProject(null);
                }
              }
            }
          }
        ]}
      />

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />

    </View>
  );
}
