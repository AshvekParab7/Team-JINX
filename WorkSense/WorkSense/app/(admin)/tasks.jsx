import React, { useState } from 'react';
import {
    View, Text, StyleSheet, FlatList,
    TouchableOpacity, Modal, TextInput
} from 'react-native';
import {
    Plus, CheckCircle, Clock, AlertTriangle, X
} from 'lucide-react-native';

const COLORS = {
    bg: '#0F172A',
    card: '#1E293B',
    primary: '#0284C7',
    success: '#22C55E',
    warning: '#F59E0B',
    danger: '#EF4444',
    text: '#F8FAFC',
    muted: '#94A3B8'
};

const INITIAL_TASKS = [
    { id: '1', title: 'Clean Market Area', assignedTo: 'Ramesh', status: 'Pending', priority: 'High' },
    { id: '2', title: 'Empty Bins - Ward 4', assignedTo: 'Suresh', status: 'In Progress', priority: 'Medium' },
    { id: '3', title: 'Road Sweeping - Beach Rd', assignedTo: 'Amit', status: 'Completed', priority: 'Low' },
];

export default function TasksScreen() {

    const [tasks, setTasks] = useState(INITIAL_TASKS);
    const [modalVisible, setModalVisible] = useState(false);
    const [editTask, setEditTask] = useState(null);

    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newAssignee, setNewAssignee] = useState('');

    const addTask = () => {
        if (!newTaskTitle || !newAssignee) return;

        setTasks(prev => [
            ...prev,
            {
                id: Date.now().toString(),
                title: newTaskTitle,
                assignedTo: newAssignee,
                status: 'Pending',
                priority: 'Medium'
            }
        ]);

        setModalVisible(false);
        setNewTaskTitle('');
        setNewAssignee('');
    };

    const updatePriority = (taskId, newPriority) => {
        setTasks(prev =>
            prev.map(t =>
                t.id === taskId ? { ...t, priority: newPriority } : t
            )
        );
    };

    const getPriorityColor = (p) => {
        if (p === 'High') return COLORS.danger;
        if (p === 'Medium') return COLORS.warning;
        return COLORS.success;
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Completed': return <CheckCircle size={20} color={COLORS.success} />;
            case 'In Progress': return <Clock size={20} color={COLORS.warning} />;
            default: return <AlertTriangle size={20} color={COLORS.muted} />;
        }
    };

    return (
        <View style={styles.container}>

            {/* HEADER */}
            <View style={styles.header}>
                <Text style={styles.title}>TASK COMMAND</Text>
                <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
                    <Plus color="#fff" size={22} />
                </TouchableOpacity>
            </View>

            {/* TASK LIST */}
            <FlatList
                data={tasks}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingBottom: 100 }}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.card}
                        onPress={() => setEditTask(item)}
                    >

                        {/* TOP */}
                        <View style={styles.cardTop}>
                            <Text style={styles.cardTitle}>{item.title}</Text>
                            {getStatusIcon(item.status)}
                        </View>

                        {/* ASSIGNEE */}
                        <Text style={styles.assignee}>👤 {item.assignedTo}</Text>

                        {/* BADGES */}
                        <View style={styles.badgeRow}>

                            <View style={[
                                styles.badge,
                                { backgroundColor: getPriorityColor(item.priority) }
                            ]}>
                                <Text style={styles.badgeText}>
                                    {item.priority}
                                </Text>
                            </View>

                            <View style={[
                                styles.badge,
                                {
                                    backgroundColor:
                                        item.status === 'Completed'
                                            ? COLORS.success
                                            : COLORS.primary
                                }
                            ]}>
                                <Text style={styles.badgeText}>
                                    {item.status}
                                </Text>
                            </View>

                        </View>

                    </TouchableOpacity>
                )}
            />

            {/* ➕ CREATE TASK MODAL */}
            <Modal visible={modalVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                        <Text style={styles.modalTitle}>Create Task</Text>

                        <TextInput
                            placeholder="Task Title"
                            placeholderTextColor={COLORS.muted}
                            style={styles.input}
                            value={newTaskTitle}
                            onChangeText={setNewTaskTitle}
                        />

                        <TextInput
                            placeholder="Assign Worker"
                            placeholderTextColor={COLORS.muted}
                            style={styles.input}
                            value={newAssignee}
                            onChangeText={setNewAssignee}
                        />

                        <TouchableOpacity style={styles.submitBtn} onPress={addTask}>
                            <Text style={{ color: '#fff' }}>Create</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* ✏️ EDIT TASK MODAL */}
            <Modal visible={!!editTask} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>

                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Update Priority</Text>
                            <TouchableOpacity onPress={() => setEditTask(null)}>
                                <X color="#fff" size={22} />
                            </TouchableOpacity>
                        </View>

                        {['Low', 'Medium', 'High'].map(p => (
                            <TouchableOpacity
                                key={p}
                                style={[
                                    styles.priorityBtn,
                                    { backgroundColor: getPriorityColor(p) }
                                ]}
                                onPress={() => {
                                    updatePriority(editTask.id, p);
                                    setEditTask(null);
                                }}
                            >
                                <Text style={{ color: '#fff' }}>{p}</Text>
                            </TouchableOpacity>
                        ))}

                    </View>
                </View>
            </Modal>

        </View>
    );
}

/* 🎨 STYLES */

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        marginTop: 30
    },

    title: {
        fontSize: 22,
        fontWeight: '900',
        color: COLORS.text
    },

    addBtn: {
        backgroundColor: COLORS.primary,
        padding: 10,
        borderRadius: 10
    },

    card: {
        backgroundColor: COLORS.card,
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        elevation: 4
    },

    cardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },

    cardTitle: {
        color: COLORS.text,
        fontWeight: 'bold',
        fontSize: 16
    },

    assignee: {
        color: COLORS.muted,
        marginTop: 5
    },

    badgeRow: {
        flexDirection: 'row',
        marginTop: 10
    },

    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 10,
        marginRight: 8
    },

    badgeText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: 'bold'
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center'
    },

    modalBox: {
        backgroundColor: COLORS.card,
        padding: 20,
        borderRadius: 15,
        width: '85%'
    },

    modalTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10
    },

    input: {
        backgroundColor: COLORS.bg,
        color: '#fff',
        padding: 12,
        borderRadius: 10,
        marginBottom: 10
    },

    submitBtn: {
        backgroundColor: COLORS.primary,
        padding: 12,
        borderRadius: 10,
        alignItems: 'center'
    },

    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15
    },

    priorityBtn: {
        padding: 12,
        borderRadius: 10,
        marginBottom: 10,
        alignItems: 'center'
    }
});