import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, FlatList,
    TouchableOpacity, Modal
} from 'react-native';
import {
    AlertTriangle, User, CheckCircle, Trash2
} from 'lucide-react-native';

const COLORS = {
    bg: '#0F172A',
    card: '#1E293B',
    primary: '#0284C7',
    success: '#22C55E',
    danger: '#EF4444',
    warning: '#F59E0B',
    text: '#F8FAFC',
    muted: '#94A3B8'
};

const BASE_DATA = [
    {
        id: '1',
        type: 'complaint',
        title: 'Garbage not collected',
        location: 'Panaji Ward 5',
        time: '10:20 AM',
        priority: 'High',
        status: 'pending',
        assigned: 'Not Assigned',
    }
];

// 🚛 TRUCK DATA
const TRUCKS = [
    { id: "MH12AB1234", lat: 15.4909, lng: 73.8278 },
    { id: "GA07XY5678", lat: 15.5500, lng: 73.8000 },
    { id: "GA03LM9999", lat: 15.3000, lng: 73.9500 }
];

// 📍 BIN LOCATION (Panaji)
const BIN_LOCATION = { lat: 15.4909, lng: 73.8278 };

// 📏 DISTANCE
const getDistance = (lat1, lon1, lat2, lon2) => {
    return Math.sqrt(
        Math.pow(lat1 - lat2, 2) + Math.pow(lon1 - lon2, 2)
    );
};

// 🤖 AUTO ASSIGN
const assignNearestTruck = () => {
    let min = Infinity;
    let nearest = null;

    TRUCKS.forEach(truck => {
        const dist = getDistance(
            BIN_LOCATION.lat,
            BIN_LOCATION.lng,
            truck.lat,
            truck.lng
        );

        if (dist < min) {
            min = dist;
            nearest = truck;
        }
    });

    return {
        truckId: nearest.id,
        eta: Math.floor(min * 100)+13
    };
};

export default function AlertsScreen() {

    const [data, setData] = useState(BASE_DATA);
    const [filter, setFilter] = useState('all');
    const [selected, setSelected] = useState(null);
    const [deletedIds, setDeletedIds] = useState([]);

    useEffect(() => {
        const interval = setInterval(() => {
            const binAlerts = global.binAlerts || [];

            const filteredAlerts = binAlerts.filter(
                alert => !deletedIds.includes(alert.id)
            );

            setData(prev => {
                const existingIds = new Set(prev.map(item => item.id));

                const newAlerts = filteredAlerts.filter(
                    alert => !existingIds.has(alert.id)
                );

                // 🤖 ADD AI ASSIGNMENT
                const enhanced = newAlerts.map(alert => {
                    if (alert.type === "system") {
                        const assigned = assignNearestTruck();
                        return {
                            ...alert,
                            assignedTruck: assigned.truckId,
                            eta: assigned.eta
                        };
                    }
                    return alert;
                });

                return [...prev, ...enhanced];
            });

        }, 1500);

        return () => clearInterval(interval);
    }, [deletedIds]);

    const filtered = data.filter(item => {
        if (filter === 'all') return true;
        return item.type === filter;
    });

    const getPriorityColor = (p) => {
        if (p === 'High') return COLORS.danger;
        if (p === 'Medium') return COLORS.warning;
        return COLORS.success;
    };

    const getStatusColor = (s) => {
        return s === 'resolved' ? COLORS.success : COLORS.primary;
    };

    const markResolved = (id) => {
        if (!id) return;

        setData(prev =>
            prev.map(item =>
                item.id === id ? { ...item, status: 'resolved' } : item
            )
        );

        setSelected(null);
    };

    const deleteAlert = (id) => {
        if (!id) return;

        setDeletedIds(prev => [...prev, id]);
        setData(prev => prev.filter(item => item.id !== id));
        setSelected(null);
    };

    return (
        <View style={styles.container}>

            <Text style={styles.title}>ALERT CENTER</Text>
            <Text style={styles.sub}>AI-powered monitoring 🚀</Text>

            {/* FILTER */}
            <View style={styles.filterRow}>
                {['all', 'complaint', 'system'].map(f => (
                    <TouchableOpacity
                        key={f}
                        style={[styles.filterBtn, filter === f && styles.active]}
                        onPress={() => setFilter(f)}
                    >
                        <Text style={styles.filterText}>{f.toUpperCase()}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* LIST */}
            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.card}
                        onPress={() => setSelected(item)}
                    >

                        <View style={[
                            styles.icon,
                            { backgroundColor: getPriorityColor(item.priority) }
                        ]}>
                            <AlertTriangle color="#fff" size={18} />
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text style={styles.cardTitle}>{item.title}</Text>

                            <Text style={styles.meta}>📍 {item.location}</Text>
                            <Text style={styles.meta}>⏰ {item.time}</Text>

                            {/* 🤖 AI OUTPUT */}
                            {item.assignedTruck ? (
                                <>
                                    <Text style={styles.meta}>
                                        🚛 Assigned: {item.assignedTruck}
                                    </Text>
                                    <Text style={styles.meta}>
                                        ⏱ ETA: {item.eta} mins
                                    </Text>
                                </>
                            ) : (
                                <Text style={styles.meta}>
                                    👤 {item.assigned || 'Not Assigned'}
                                </Text>
                            )}
                        </View>

                    </TouchableOpacity>
                )}
            />

            {/* MODAL */}
            <Modal visible={selected !== null} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>

                        <Text style={styles.modalTitle}>{selected?.title}</Text>

                        <Text style={styles.modalText}>📍 {selected?.location}</Text>
                        <Text style={styles.modalText}>⏰ {selected?.time}</Text>

                        {selected?.assignedTruck && (
                            <>
                                <Text style={styles.modalText}>
                                    🚛 Assigned: {selected.assignedTruck}
                                </Text>
                                <Text style={styles.modalText}>
                                    ⏱ ETA: {selected.eta} mins
                                </Text>
                            </>
                        )}

                        <View style={styles.actions}>
                            <TouchableOpacity
                                style={[styles.actionBtn, { backgroundColor: COLORS.success }]}
                                onPress={() => markResolved(selected?.id)}
                            >
                                <CheckCircle color="#fff" size={18} />
                                <Text style={styles.actionText}>Resolve</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.actionBtn, { backgroundColor: COLORS.danger }]}
                                onPress={() => deleteAlert(selected?.id)}
                            >
                                <Trash2 color="#fff" size={18} />
                                <Text style={styles.actionText}>Delete</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity onPress={() => setSelected(null)}>
                            <Text style={styles.close}>Close</Text>
                        </TouchableOpacity>

                    </View>
                </View>
            </Modal>

        </View>
    );
}

/* COMPONENT */
const Badge = ({ text, color }) => (
    <View style={[styles.badge, { backgroundColor: color }]}>
        <Text style={styles.badgeText}>{text}</Text>
    </View>
);

/* STYLES */
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
    title: { color: '#fff', fontSize: 24, fontWeight: '900' },
    sub: { color: COLORS.muted, marginBottom: 10 },

    filterRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    filterBtn: { backgroundColor: COLORS.card, padding: 8, borderRadius: 10 },
    active: { backgroundColor: COLORS.primary },
    filterText: { color: '#fff', fontSize: 10 },

    card: { flexDirection: 'row', backgroundColor: COLORS.card, padding: 14, borderRadius: 16, marginBottom: 10 },
    icon: { padding: 10, borderRadius: 20, marginRight: 10 },

    cardTitle: { color: '#fff', fontWeight: 'bold' },
    meta: { color: COLORS.muted, fontSize: 12 },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center' },
    modalBox: { backgroundColor: COLORS.card, margin: 20, borderRadius: 16, padding: 16 },

    modalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    modalText: { color: COLORS.muted, marginTop: 6 },

    actions: { flexDirection: 'column', gap: 10, marginTop: 15 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 10 },
    actionText: { color: '#fff', marginLeft: 5 },

    close: { color: '#fff', textAlign: 'center', marginTop: 10 }
});