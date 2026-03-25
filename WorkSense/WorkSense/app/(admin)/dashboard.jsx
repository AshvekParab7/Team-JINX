import React from 'react';
import {
    StyleSheet, View, Text, ScrollView, TouchableOpacity,
    Dimensions, SafeAreaView, StatusBar, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import {
    Users, Truck, ShieldAlert, Map, ClipboardList,
    Camera, Bell, Brain, Info, ChevronRight,
    Trash2, LogOut
} from 'lucide-react-native';
import { LineChart } from 'react-native-chart-kit';
import { logout } from '../../src/services/authApi';

const screenWidth = Dimensions.get('window').width;

const COLORS = {
    darkBg: '#0F172A',
    cardBg: '#1E293B',
    primary: '#0284C7',
    success: '#0D9488',
    danger: '#EF4444',
    warning: '#F59E0B',
    muted: '#94A3B8',
};

const AdminDashboard = () => {
    const router = useRouter();

    async function handleLogout() {
        await logout();
        router.replace('/login');
    }

    const showAuditData = (title, rawValue) => {
        Alert.alert(
            `Audit Trail: ${title}`,
            `${rawValue}\nSource: Secure_GPS_Log\nIntegrity: Verified ✅`
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* HEADER */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>COMMAND CENTER</Text>
                    <Text style={styles.headerSub}>Smart Municipal System</Text>
                </View>

                <View style={styles.headerActions}>
                    <TouchableOpacity style={styles.syncBtn}>
                        <Text style={styles.syncBtnText}>SYNC</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                        <LogOut size={20} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* 🔥 QUICK ACTIONS */}
                <Text style={styles.sectionTitle}>Quick Actions</Text>
                <View style={styles.quickGrid}>

                    <QuickBtn icon={<Map color="#fff" />} text="Live Map"
                        onPress={() => router.push('/(admin)/live-map')} />

                    <QuickBtn icon={<ClipboardList color="#fff" />} text="Tasks"
                        onPress={() => router.push('/(admin)/tasks')} />

                    <QuickBtn icon={<Camera color="#fff" />} text="Verify"
                        onPress={() => router.push('/(admin)/verification')} />

                    <QuickBtn icon={<Users color="#fff" />} text="Alerts"
                        onPress={() => router.push('/(admin)/alerts')} />



                </View>

                {/* 📊 STATS */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <StatCard title="Attendance" val="92%"
                        icon={<Users color={COLORS.primary} size={20} />}
                        onPress={() => showAuditData("Attendance", "184/200 active")} />

                    <StatCard title="Routes Done" val="78%"
                        icon={<Truck color={COLORS.success} size={20} />}
                        onPress={() => showAuditData("Routes", "45/60 completed")} />

                    <StatCard title="Alerts" val="3"
                        icon={<ShieldAlert color={COLORS.danger} size={20} />}
                        isAlert
                        onPress={() => router.push('/(admin)/alerts')} />
                    <QuickBtn icon={<Trash2 color="#fff" />} text="Dustbin"
                        onPress={() => router.push('/(admin)/dustbin')} />
                </ScrollView>

                {/* 📈 CHART */}
                <View style={styles.chartCard}>
                    <Text style={styles.chartTitle}>Efficiency Trends</Text>
                    <LineChart
                        data={{
                            labels: ["8", "10", "12", "2", "4"],
                            datasets: [{ data: [40, 70, 95, 80, 85] }]
                        }}
                        width={screenWidth - 60}
                        height={180}
                        chartConfig={chartConfig}
                        bezier
                    />
                </View>

                {/* 🚨 ALERTS SECTION */}
                <Text style={styles.sectionTitle}>Live Alerts</Text>
                <View style={styles.alertCard}>
                    <AlertRow text="🚛 Truck skipped Ward 5" color={COLORS.danger} />
                    <AlertRow text="🗑 Bin Full (IoT)" color={COLORS.warning} />
                    <AlertRow text="⚠ Worker inactive 30 mins" color={COLORS.primary} />
                </View>

                {/* 📍 FIELD STATUS */}
                <Text style={styles.sectionTitle}>Field Status</Text>
                <View style={styles.tableCard}>
                    <UserRow name="Amit Sharma" ward="Ward 04" status="ACTIVE" color={COLORS.success} />
                    <UserRow name="Sonia Varma" ward="Ward 12" status="SPOOFING" color={COLORS.danger} />
                    <UserRow name="Rajesh Kumar" ward="Ward 09" status="IDLE" color={COLORS.warning} />
                </View>

                {/* 🤖 AI INSIGHTS */}
                <Text style={styles.sectionTitle}>AI Insights</Text>
                <View style={styles.insightCard}>
                    <Text style={styles.insightText}>
                        🔴 Ward 5 has highest complaints
                    </Text>
                    <Text style={styles.insightText}>
                        ⚡ Increase workforce in Zone B
                    </Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

/* COMPONENTS */

const QuickBtn = ({ icon, text, onPress }) => (
    <TouchableOpacity style={styles.quickBtn} onPress={onPress}>
        {icon}
        <Text style={styles.quickText}>{text}</Text>
    </TouchableOpacity>
);

const StatCard = ({ title, val, icon, onPress, isAlert }) => (
    <View style={[styles.statCard, isAlert && { borderColor: '#EF4444', borderWidth: 1 }]}>
        <View style={styles.statHeader}>
            {icon}
            <TouchableOpacity onPress={onPress}>
                <Info color="#94A3B8" size={14} />
            </TouchableOpacity>
        </View>
        <Text style={styles.statVal}>{val}</Text>
        <Text style={styles.statTitle}>{title}</Text>
    </View>
);

const AlertRow = ({ text, color }) => (
    <Text style={{ color, marginBottom: 6 }}>{text}</Text>
);

const UserRow = ({ name, ward, status, color }) => (
    <View style={styles.row}>
        <View>
            <Text style={styles.rowName}>{name}</Text>
            <Text style={styles.rowWard}>{ward}</Text>
        </View>
        <Text style={{ color }}>{status}</Text>
        <ChevronRight color="#94A3B8" size={18} />
    </View>
);

/* CHART CONFIG */

const chartConfig = {
    backgroundGradientFrom: '#1E293B',
    backgroundGradientTo: '#1E293B',
    color: (opacity = 1) => `rgba(2,132,199,${opacity})`,
};

/* STYLES */

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },

    header: {
        padding: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    headerSub: { color: '#0D9488', fontSize: 12 },

    headerActions: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center'
    },

    syncBtn: { backgroundColor: '#0284C7', padding: 8, borderRadius: 8 },
    syncBtnText: { color: '#fff' },

    logoutBtn: {
        backgroundColor: '#EF4444',
        padding: 10,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center'
    },

    scrollContent: { padding: 16 },

    sectionTitle: { color: '#fff', fontSize: 16, marginVertical: 10 },

    quickGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20
    },

    quickBtn: {
        backgroundColor: '#0284C7',
        padding: 12,
        borderRadius: 12,
        alignItems: 'center',
        width: '22%',
        marginBottom: 10
    },

    quickText: { color: '#fff', fontSize: 10 },

    statCard: {
        backgroundColor: '#1E293B',
        padding: 15,
        borderRadius: 15,
        marginRight: 10
    },

    statHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },

    statVal: { color: '#fff', fontSize: 20 },
    statTitle: { color: '#94A3B8', fontSize: 10 },

    chartCard: {
        backgroundColor: '#1E293B',
        padding: 15,
        borderRadius: 15,
        marginVertical: 20
    },

    chartTitle: { color: '#fff' },

    alertCard: {
        backgroundColor: '#1E293B',
        padding: 10,
        borderRadius: 12
    },

    tableCard: {
        backgroundColor: '#1E293B',
        padding: 10,
        borderRadius: 12
    },

    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 10
    },

    rowName: { color: '#fff' },
    rowWard: { color: '#94A3B8' },

    insightCard: {
        backgroundColor: '#1E293B',
        padding: 15,
        borderRadius: 12
    },

    insightText: { color: '#fff', marginBottom: 5 }
});

export default AdminDashboard;