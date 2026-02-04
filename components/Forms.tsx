import { Toast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Consultant, Project, useAppStore } from '@/store/useAppStore';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, ScrollView, TouchableWithoutFeedback, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

interface ConsultantFormProps {
    initialValues?: Partial<Consultant>;
    onSubmitSuccess?: () => void;
    submitLabel?: string;
}

export function ConsultantForm({ initialValues, onSubmitSuccess, submitLabel = "Guardar Consultor" }: ConsultantFormProps) {
    const { addConsultant, updateConsultant } = useAppStore();
    const isEditing = !!initialValues?.id;
    const [errorToast, setErrorToast] = useState<{ visible: boolean, message: string }>({ visible: false, message: '' });

    const { control, handleSubmit, reset, formState: { errors } } = useForm({
        defaultValues: {
            name: initialValues?.name || '',
            role: initialValues?.role || '',
            email: initialValues?.email || '',
            phone: initialValues?.phone || '',
            skills: initialValues?.skills ? initialValues.skills.join(', ') : ''
        }
    });

    const onSubmit = async (data: any) => {
        const skillsArray = data.skills.split(',').map((s: string) => s.trim()).filter(Boolean);
        let result;

        if (isEditing && initialValues?.id) {
            result = await updateConsultant(initialValues.id, {
                name: data.name,
                role: data.role,
                email: data.email,
                phone: data.phone,
                skills: skillsArray
            });
        } else {
            result = await addConsultant({
                name: data.name,
                role: data.role,
                email: data.email,
                phone: data.phone,
                skills: skillsArray
            });
        }

        if (result.success) {
            reset();
            onSubmitSuccess?.();
        } else {
            setErrorToast({ visible: true, message: result.error || 'Ocurrió un error inesperado' });
        }
    };

    return (
        <ScrollView>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <KeyboardAwareScrollView
                    contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                    enableOnAndroid={true}
                    extraScrollHeight={50}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="flex flex-col gap-4">
                        <Controller control={control} rules={{ required: 'Requerido' }} name="name"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input label="Nombre Completo" placeholder="Ej. Juan Pérez" onBlur={onBlur} onChangeText={onChange} value={value} error={errors.name?.message as string} />
                            )} />

                        <Controller control={control} rules={{ required: 'Requerido' }} name="role"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input label="Rol (ej. Dev Senior)" placeholder="Desarrollador Senior" onBlur={onBlur} onChangeText={onChange} value={value} error={errors.role?.message as string} />
                            )} />

                        <Controller control={control} rules={{ required: 'Requerido' }} name="email"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input label="Email" placeholder="correo@ejemplo.com" keyboardType="email-address" onBlur={onBlur} onChangeText={onChange} value={value} error={errors.email?.message as string} />
                            )} />

                        <Controller control={control} name="phone" rules={{ required: 'Requerido' }}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input label="Teléfono" placeholder="+51 999 999 999" keyboardType="phone-pad" onBlur={onBlur} onChangeText={onChange} value={value} error={errors.phone?.message as string} />
                            )} />

                        <Controller control={control} name="skills" rules={{ required: 'Requerido' }}
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input label="Habilidades (separadas por coma)" placeholder="React, Node, SQL" onBlur={onBlur} onChangeText={onChange} value={value} error={errors.skills?.message as string} />
                            )} />

                        <Button title={submitLabel} onPress={handleSubmit(onSubmit)} className="mt-2" />
                    </View>
                </KeyboardAwareScrollView>
            </TouchableWithoutFeedback>
            <Toast
                visible={errorToast.visible}
                message={errorToast.message}
                type="error"
                onHide={() => setErrorToast({ ...errorToast, visible: false })}
            />
        </ScrollView >
    );
}

interface ProjectFormProps {
    initialValues?: Partial<Project>;
    onSubmitSuccess?: () => void;
    submitLabel?: string;
}

export function ProjectForm({ initialValues, onSubmitSuccess, submitLabel = "Crear Proyecto" }: ProjectFormProps) {
    const { addProject, updateProject } = useAppStore();
    const isEditing = !!initialValues?.id;
    const [errorToast, setErrorToast] = useState<{ visible: boolean, message: string }>({ visible: false, message: '' });

    const { control, handleSubmit, reset, formState: { errors } } = useForm({
        defaultValues: {
            name: initialValues?.name || '',
            description: initialValues?.description || '',
            color: initialValues?.color || '#6366f1'
        }
    });

    const onSubmit = async (data: any) => {
        let result;
        if (isEditing && initialValues?.id) {
            result = await updateProject(initialValues.id, {
                name: data.name,
                description: data.description,
                color: data.color
            });
        } else {
            result = await addProject({
                name: data.name,
                description: data.description,
                color: data.color || '#6366f1'
            });
        }

        if (result.success) {
            reset();
            onSubmitSuccess?.();
        } else {
            setErrorToast({ visible: true, message: result.error || 'Ocurrió un error inesperado' });
        }
    };

    return (
        <ScrollView>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <KeyboardAwareScrollView
                    contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                    enableOnAndroid={true}
                    extraScrollHeight={20}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="flex flex-col gap-4">
                        <Controller control={control} rules={{ required: 'Requerido' }} name="name"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input label="Nombre del Proyecto" placeholder="Ej. Sistema de Gestión" onBlur={onBlur} onChangeText={onChange} value={value} error={errors.name?.message as string} />
                            )} />

                        <Controller control={control} rules={{ required: 'Requerido' }} name="description"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input label="Descripción Corta" placeholder="Breve descripción del proyecto" onBlur={onBlur} onChangeText={onChange} value={value} error={errors.description?.message as string} />
                            )} />

                        <Controller control={control} name="color"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <Input label="Color Hex (ej. #ef4444)" placeholder="#6366f1" onBlur={onBlur} onChangeText={onChange} value={value} />
                            )} />

                        <Button title={submitLabel} onPress={handleSubmit(onSubmit)} className="mt-2" variant="secondary" />
                    </View>
                </KeyboardAwareScrollView>
            </TouchableWithoutFeedback>
            <Toast
                visible={errorToast.visible}
                message={errorToast.message}
                type="error"
                onHide={() => setErrorToast({ ...errorToast, visible: false })}
            />
        </ScrollView >
    );
}
