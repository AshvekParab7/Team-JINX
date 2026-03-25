import React, { useState } from 'react';
import {
    View, Text, StyleSheet, FlatList,
    TouchableOpacity, Modal, Image, SafeAreaView
} from 'react-native';
import {
    CheckCircle, XCircle, Eye, User, MapPin, Clock, Activity, ShieldAlert, CheckSquare
} from 'lucide-react-native';

const COLORS = {
    bg: '#0F172A',
    card: '#1E293B',
    primary: '#38BDF8', // Bright blue for user icon
    success: '#22C55E',
    danger: '#EF4444',
    warning: '#F59E0B',
    text: '#F8FAFC',
    muted: '#94A3B8',
    border: '#334155'
};

// Expanded Data to make the screen look full
const INITIAL_DATA = [
    {
        id: '1',
        worker: 'Ramesh',
        task: 'Garbage Collection Ward 5',
        time: '10:30 AM',
        location: 'Panaji',
        status: 'pending',
        suspicious: false,
        image: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=800'
    },
    {
        id: '2',
        worker: 'Suresh',
        task: 'Road Cleaning',
        time: '12:00 PM',
        location: 'Mapusa',
        status: 'pending',
        suspicious: true,
        image: 'https://images.unsplash.com/photo-1528190336454-13cd56b45b5a?auto=format&fit=crop&q=80&w=800'
    },
    {
        id: '3',
        worker: 'Amit',
        task: 'Public Toilet Sanitization',
        time: '01:15 PM',
        location: 'Margao',
        status: 'pending',
        suspicious: false,
        image: 'https://images.unsplash.com/photo-1584824486516-0555a07fc511?auto=format&fit=crop&q=80&w=800'
    },
    {
        id: '4',
        worker: 'Priya',
        task: 'Park Maintenance',
        time: '09:00 AM',
        location: 'Vasco',
        status: 'pending',
        suspicious: true,
        image: 'https://images.unsplash.com/photo-1585255318859-f5c15f4cffe9?auto=format&fit=crop&q=80&w=800'
    },
    {
        id: '5',
        worker: 'John',
        task: 'Street Light Repair',
        time: '04:30 PM',
        location: 'Ponda',
        status: 'approved',
        suspicious: false,
        image: 'https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&q=80&w=800'
    }
];

export default function VerificationScreen() {
    const [data, setData] = useState(INITIAL_DATA);
    const [selected, setSelected] = useState(null);

    const updateStatus = (id, newStatus) => {
        if (!id) return;
        setData(prev =>
            prev.map(item =>
                item.id === id ? { ...item, status: newStatus, suspicious: false } : item
            )
        );
        setSelected(null);
    };

    const getStatusColor = (status) => {
        if (status === 'approved') return COLORS.success;
        if (status === 'rejected') return COLORS.danger;
        return COLORS.warning;
    };

    // Calculate stats to fill up the top UI
    const pendingCount = data.filter(d => d.status === 'pending').length;
    const suspiciousCount = data.filter(d => d.suspicious).length;
    const approvedCount = data.filter(d => d.status === 'approved').length;

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>

                {/* 🔥 HEADER SECTION */}
                <View style={styles.header}>
                    <Text style={styles.title}>VERIFICATION PANEL</Text>
                    <Text style={styles.sub}>Validate field work with proof</Text>
                </View>

                {/* 🔥 SUMMARY DASHBOARD (Makes UI look full & enterprise) */}
                <View style={styles.statsContainer}>
                    <View style={styles.statBox}>
                        <Activity color={COLORS.warning} size={20} />
                        <Text style={styles.statNumber}>{pendingCount}</Text>
                        <Text style={styles.statLabel}>Pending</Text>
                    </View>
                    <View style={styles.statBox}>
                        <ShieldAlert color={COLORS.danger} size={20} />
                        <Text style={styles.statNumber}>{suspiciousCount}</Text>
                        <Text style={styles.statLabel}>Suspicious</Text>
                    </View>
                    <View style={styles.statBox}>
                        <CheckSquare color={COLORS.success} size={20} />
                        <Text style={styles.statNumber}>{approvedCount}</Text>
                        <Text style={styles.statLabel}>Verified</Text>
                    </View>
                </View>

                {/* 🔥 LIST SECTION */}
                <FlatList
                    data={data}
                    keyExtractor={item => item.id}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.card}
                            activeOpacity={0.8}
                            onPress={() => setSelected(item)}
                        >
                            {/* LEFT SIDE - Info */}
                            <View style={styles.info}>
                                <Text style={styles.task}>{item.task}</Text>
                                
                                <View style={styles.row}>
                                    <User color={COLORS.primary} size={14} />
                                    <Text style={styles.worker}>{item.worker}</Text>
                                </View>
                                
                                <View style={styles.row}>
                                    <MapPin color={COLORS.danger} size={14} />
                                    <Text style={styles.meta}>{item.location}</Text>
                                    <Text style={styles.dot}> • </Text>
                                    <Clock color={COLORS.muted} size={14} />
                                    <Text style={styles.meta}>{item.time}</Text>
                                </View>

                                {/* BADGES */}
                                <View style={styles.badgeRow}>
                                    <View style={[styles.badge, { backgroundColor: getStatusColor(item.status) }]}>
                                        <Text style={styles.badgeText}>{item.status}</Text>
                                    </View>
                                    {item.suspicious && (
                                        <View style={[styles.badge, { backgroundColor: COLORS.danger }]}>
                                            <Text style={styles.badgeText}>SUSPICIOUS</Text>
                                        </View>
                                    )}
                                </View>
                            </View>

                            {/* RIGHT SIDE - Icon */}
                            <View style={styles.actionIconContainer}>
                                <Eye color={COLORS.muted} size={20} />
                            </View>
                        </TouchableOpacity>
                    )}
                />

                {/* 🔥 MODERN FLOATING MODAL */}
                <Modal visible={!!selected} transparent animationType="fade">
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalBox}>
                            
                            {/* Image Header */}
                            <View style={styles.imageContainer}>
                                <Image source={{ uri: selected?.image }} style={styles.modalImage} />
                                <View style={styles.modalBadge}>
                                    <Text style={styles.badgeText}>{selected?.status.toUpperCase()}</Text>
                                </View>
                            </View>

                            {/* Details */}
                            <View style={styles.modalContent}>
                                <Text style={styles.modalTitle}>{selected?.task}</Text>
                                
                                <View style={styles.modalDetailRow}>
                                    <User color={COLORS.primary} size={16} />
                                    <Text style={styles.modalText}>{selected?.worker}</Text>
                                </View>
                                
                                <View style={styles.modalDetailRow}>
                                    <MapPin color={COLORS.danger} size={16} />
                                    <Text style={styles.modalText}>{selected?.location}</Text>
                                </View>
                                
                                <View style={styles.modalDetailRow}>
                                    <Clock color={COLORS.muted} size={16} />
                                    <Text style={styles.modalText}>{selected?.time}</Text>
                                </View>

                                {/* Actions */}
                                <View style={styles.actions}>
                                    <TouchableOpacity
                                        style={[styles.actionBtn, { backgroundColor: 'rgba(34, 197, 94, 0.1)', borderColor: COLORS.success }]}
                                        onPress={() => updateStatus(selected?.id, 'approved')}
                                    >
                                        <CheckCircle color={COLORS.success} size={20} />
                                        <Text style={[styles.actionText, { color: COLORS.success }]}>Approve</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.actionBtn, { backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: COLORS.danger }]}
                                        onPress={() => updateStatus(selected?.id, 'rejected')}
                                    >
                                        <XCircle color={COLORS.danger} size={20} />
                                        <Text style={[styles.actionText, { color: COLORS.danger }]}>Reject</Text>
                                    </TouchableOpacity>
                                </View>

                                {/* Close Button */}
                                <TouchableOpacity style={styles.closeBtn} onPress={() => setSelected(null)}>
                                    <Text style={styles.closeBtnText}>Close Window</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>

            </View>
        </SafeAreaView>
    );
}

/* 🎨 STYLES */
const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: COLORS.bg },
    container: { flex: 1, paddingHorizontal: 16, paddingTop: 10 },

    // Header
    header: { marginBottom: 20 },
    title: { color: COLORS.text, fontSize: 24, fontWeight: '900', letterSpacing: 0.5 },
    sub: { color: COLORS.muted, fontSize: 14, marginTop: 4 },

    // Summary Stats
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        gap: 10
    },
    statBox: {
        flex: 1,
        backgroundColor: COLORS.card,
        padding: 15,
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border
    },
    statNumber: { color: COLORS.text, fontSize: 22, fontWeight: 'bold', marginVertical: 4 },
    statLabel: { color: COLORS.muted, fontSize: 12, fontWeight: '600' },

    // Cards
    card: {
        backgroundColor: COLORS.card,
        borderRadius: 16,
        marginBottom: 12,
        flexDirection: 'row',
        padding: 16,
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    info: { flex: 1 },
    task: { color: COLORS.text, fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
    
    row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
    worker: { color: COLORS.primary, fontSize: 13, marginLeft: 6, fontWeight: '600' },
    meta: { color: COLORS.muted, fontSize: 13, marginLeft: 6 },
    dot: { color: COLORS.muted, fontSize: 13, marginHorizontal: 4 },

    badgeRow: { flexDirection: 'row', marginTop: 8 },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginRight: 8
    },
    badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },

    actionIconContainer: {
        padding: 10,
        borderRadius: 50,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: '#0F172A'
    },

    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)',
        justifyContent: 'center',
        padding: 20
    },
    modalBox: {
        backgroundColor: COLORS.card,
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
    },
    imageContainer: { position: 'relative' },
    modalImage: { width: '100%', height: 250 },
    modalBadge: {
        position: 'absolute',
        top: 15,
        right: 15,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)'
    },
    
    modalContent: { padding: 20 },
    modalTitle: { color: COLORS.text, fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
    modalDetailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    modalText: { color: COLORS.muted, marginLeft: 10, fontSize: 15 },

    actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, gap: 12 },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
    },
    actionText: { fontWeight: 'bold', marginLeft: 8, fontSize: 15 },

    closeBtn: {
        marginTop: 15,
        alignItems: 'center',
        paddingVertical: 12,
    },
    closeBtnText: { color: COLORS.muted, fontWeight: '600', fontSize: 14 }
});